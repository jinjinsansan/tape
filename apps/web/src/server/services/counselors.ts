import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  Database,
  BookingStatus,
  IntroChatStatus,
  SlotStatus,
  CounselorPlanType
} from "@tape/supabase";
import { getAdminNotificationEmail } from "@/lib/env";
import { COUNSELOR_PLAN_CONFIGS, normalizePlanSelection } from "@/constants/counselor-plans";
import {
  sendBookingAdminAlertEmail,
  sendBookingCounselorNotificationEmail,
  sendBookingCreatedEmail
} from "@/server/emails";
import { createNotification, notifyAdmin } from "@/server/services/notifications";
import { getSupabaseAdminClient } from "@/server/supabase";

type Supabase = SupabaseClient<Database>;

export class CounselorNotFoundError extends Error {
  constructor(slug: string) {
    super(`Counselor not found: ${slug}`);
    this.name = "CounselorNotFoundError";
  }
}

export class SlotUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SlotUnavailableError";
  }
}

export type CounselorProfile = Database["public"]["Tables"]["counselors"]["Row"];
export type CounselorSlot = Database["public"]["Tables"]["counselor_slots"]["Row"];
export type CounselorBooking = Database["public"]["Tables"]["counselor_bookings"]["Row"];
export type IntroChatMessage = Database["public"]["Tables"]["counselor_intro_messages"]["Row"] & {
  sender_profile?: Database["public"]["Tables"]["profiles"]["Row"] | null;
};

export type AdminBookingSummary = {
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  paidBookings: number;
  totalRevenueCents: number;
  monthly: Array<{ month: string; revenueCents: number; bookingCount: number }>;
};

type CreateBookingParams = {
  slug: string;
  clientUserId: string;
  planType: CounselorPlanType;
  notes?: string | null;
  slotId?: string | null;
};

type AdminSummaryRow = {
  total_bookings?: number | null;
  pending_bookings?: number | null;
  confirmed_bookings?: number | null;
  completed_bookings?: number | null;
  cancelled_bookings?: number | null;
  paid_bookings?: number | null;
  total_revenue_cents?: number | null;
};

type AdminMonthlyRow = {
  month: string;
  revenue_cents: number;
  booking_count: number;
};

const publicSelect = `
  id,
  slug,
  display_name,
  avatar_url,
  bio,
  specialties,
  hourly_rate_cents,
  intro_video_url,
  profile_metadata,
  accepting_bookings
`;

export const listCounselors = async (supabase = getSupabaseAdminClient()) => {
  const { data, error } = await supabase
    .from("counselors")
    .select(publicSelect)
    .eq("is_active", true)
    .order("display_name", { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
};

export const getCounselor = async (slug: string, supabase = getSupabaseAdminClient()) => {
  const { data, error } = await supabase
    .from("counselors")
    .select(`${publicSelect}, auth_user_id`)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw error;
  }
  if (!data) {
    throw new CounselorNotFoundError(slug);
  }
  return data;
};

export const listAvailableSlots = async (counselorId: string, limit = 20, supabase = getSupabaseAdminClient()) => {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("counselor_slots")
    .select("id, counselor_id, start_time, end_time, status, held_until")
    .eq("counselor_id", counselorId)
    .gte("start_time", now)
    .order("start_time", { ascending: true })
    .limit(limit);

  if (error) {
    throw error;
  }
  return data ?? [];
};

const markSlotStatus = async (
  supabase: Supabase,
  slotId: string,
  status: SlotStatus,
  extras?: Partial<Database["public"]["Tables"]["counselor_slots"]["Update"]>
) => {
  const { error } = await supabase
    .from("counselor_slots")
    .update({ status, ...extras })
    .eq("id", slotId);

  if (error) {
    throw error;
  }
};

export const createBooking = async ({
  slug,
  clientUserId,
  planType,
  notes = null,
  slotId
}: CreateBookingParams) => {
  const supabase = getSupabaseAdminClient();
  const counselor = await getCounselor(slug, supabase);

  const planSelection = normalizePlanSelection(counselor.profile_metadata);
  if (!planSelection[planType]) {
    throw new SlotUnavailableError("このプランは現在提供されていません。");
  }

  const { data: existingBooking } = await supabase
    .from("counselor_bookings")
    .select(`
      *,
      slot:counselor_slots(start_time, end_time)
    `)
    .eq("client_user_id", clientUserId)
    .eq("counselor_id", counselor.id)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existingBooking) {
    let chatId = existingBooking.intro_chat_id;

    if (!chatId) {
      const { data: chat, error: chatError } = await supabase
        .from("counselor_intro_chats")
        .insert({ booking_id: existingBooking.id })
        .select("id")
        .single();

      if (chatError) {
        throw chatError;
      }

      chatId = chat.id;

      const { error: updateExistingError } = await supabase
        .from("counselor_bookings")
        .update({ intro_chat_id: chatId })
        .eq("id", existingBooking.id);

      if (updateExistingError) {
        throw updateExistingError;
      }

      existingBooking.intro_chat_id = chatId;
    }

    let resolvedSlotId = existingBooking.slot_id;

    if (slotId !== undefined) {
      const slotChanged = slotId !== existingBooking.slot_id;

      if (slotChanged && existingBooking.slot_id) {
        await markSlotStatus(supabase, existingBooking.slot_id, "available", { held_until: null });
        resolvedSlotId = null;
      }

      if (slotId) {
        const { data: nextSlot, error: slotError } = await supabase
          .from("counselor_slots")
          .select("id, counselor_id, start_time, end_time, status, held_until")
          .eq("id", slotId)
          .maybeSingle();

        if (slotError) {
          throw slotError;
        }
        if (!nextSlot || nextSlot.counselor_id !== counselor.id) {
          throw new SlotUnavailableError("Slot not found");
        }
        if (nextSlot.status !== "available") {
          throw new SlotUnavailableError("Slot is already booked");
        }

        await markSlotStatus(supabase, nextSlot.id, "held", {
          held_until: new Date(Date.now() + 10 * 60 * 1000).toISOString()
        });
        resolvedSlotId = nextSlot.id;
      }
    }

    const { data: updatedBooking, error: updateError } = await supabase
      .from("counselor_bookings")
      .update({
        slot_id: resolvedSlotId,
        price_cents: planConfig.priceCents,
        notes,
        plan_type: planType
      })
      .eq("id", existingBooking.id)
      .select(`
        *,
        counselor:counselors(display_name, avatar_url, slug),
        slot:counselor_slots(start_time, end_time)
      `)
      .single();

    if (updateError) {
      throw updateError;
    }

    return { booking: updatedBooking, chatId, counselor };
  }

  const planConfig = COUNSELOR_PLAN_CONFIGS[planType];
  let resolvedSlotId: string | null = null;
  if (slotId) {
    const { data: slot, error: slotError } = await supabase
      .from("counselor_slots")
      .select("id, counselor_id, start_time, end_time, status, held_until")
      .eq("id", slotId)
      .maybeSingle();

    if (slotError) {
      throw slotError;
    }
    if (!slot || slot.counselor_id !== counselor.id) {
      throw new SlotUnavailableError("Slot not found");
    }
    if (slot.status !== "available") {
      throw new SlotUnavailableError("Slot is already booked");
    }

    await markSlotStatus(supabase, slot.id, "held", { held_until: new Date(Date.now() + 10 * 60 * 1000).toISOString() });
    resolvedSlotId = slot.id;
  }

  const { data: booking, error: bookingError } = await supabase
    .from("counselor_bookings")
    .insert({
      slot_id: resolvedSlotId,
      counselor_id: counselor.id,
      client_user_id: clientUserId,
      price_cents: planConfig.priceCents,
      notes,
      plan_type: planType
    })
    .select("*")
    .single();

  if (bookingError) {
    throw bookingError;
  }

  const { data: chat, error: chatError } = await supabase
    .from("counselor_intro_chats")
    .insert({ booking_id: booking.id })
    .select("id")
    .single();

  if (chatError) {
    throw chatError;
  }

  const { error: updateBookingError } = await supabase
    .from("counselor_bookings")
    .update({ intro_chat_id: chat.id })
    .eq("id", booking.id);

  if (updateBookingError) {
    throw updateBookingError;
  }

  return { booking, chatId: chat.id, counselor };
};

type CancelBookingOptions = {
  allowCounselorActor?: boolean;
};

const notifyRefundNeeded = async (bookingId: string, priceCents: number, reason: string) => {
  try {
    await notifyAdmin({
      type: "booking.refund_needed.admin",
      category: "booking",
      title: "支払い済みの予約がキャンセルされました（返金の確認）",
      body: `支払い済みの予約がキャンセルされました（${reason}）。PayPal の画面から返金の対応をお願いします。\n予約ID: ${bookingId}\n金額: ¥${Math.round(priceCents / 100).toLocaleString()}`,
      data: { booking_id: bookingId, amount_cents: priceCents }
    });
  } catch (error) {
    console.error("Failed to notify admin about refund", { bookingId, error });
  }
};

export const cancelBooking = async (
  bookingId: string,
  userId: string,
  options: CancelBookingOptions = {}
) => {
  const supabase = getSupabaseAdminClient();
  const { data: booking, error } = await supabase
    .from("counselor_bookings")
    .select(`
      *,
      counselor:counselors!counselor_bookings_counselor_id_fkey(id, display_name, auth_user_id),
      slot:counselor_slots!counselor_bookings_slot_id_fkey(id, start_time, end_time)
    `)
    .eq("id", bookingId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  if (!booking) {
    throw new SlotUnavailableError("Booking not found");
  }

  const isClient = booking.client_user_id === userId;
  const isCounselor = options.allowCounselorActor && booking.counselor?.auth_user_id === userId;

  if (!isClient && !isCounselor) {
    throw new SlotUnavailableError("Booking not found");
  }

  const { data: clientProfile } = await supabase
    .from("profiles")
    .select("id, display_name")
    .eq("id", booking.client_user_id)
    .maybeSingle();

  const withClient = () => ({
    ...booking,
    client: clientProfile ? { id: clientProfile.id, display_name: clientProfile.display_name } : null
  });

  if (booking.status === "cancelled") {
    return withClient();
  }

  if (!["pending", "confirmed"].includes(booking.status)) {
    throw new SlotUnavailableError("Only pending or confirmed bookings can be cancelled");
  }

  if (booking.slot_id) {
    await markSlotStatus(supabase, booking.slot_id, "available", { held_until: null });
  }

  const updates: Partial<Database["public"]["Tables"]["counselor_bookings"]["Update"]> = {
    status: "cancelled"
  };

  // 返金は自動では行わない。支払い済みの予約は「支払い済み」のまま残し、
  // 運営に知らせて PayPal の画面から返金してもらう。
  const shouldRefund = booking.payment_status === "paid";

  const { error: cancelError } = await supabase
    .from("counselor_bookings")
    .update(updates)
    .eq("id", booking.id);

  if (cancelError) {
    throw cancelError;
  }

  if (shouldRefund) {
    await notifyRefundNeeded(booking.id, booking.price_cents, "本人によるキャンセル");
  }

  const { data: cancelledBooking } = await supabase
    .from("counselor_bookings")
    .select(`
      *,
      counselor:counselors!counselor_bookings_counselor_id_fkey(display_name, auth_user_id),
      slot:counselor_slots!counselor_bookings_slot_id_fkey(start_time, end_time)
    `)
    .eq("id", booking.id)
    .single();

  return {
    ...cancelledBooking,
    client: clientProfile ? { id: clientProfile.id, display_name: clientProfile.display_name } : null
  };
};

type IntroMessagePayload = {
  chatId: string;
  senderUserId: string;
  body: string;
  role?: string;
};

export const postIntroMessage = async (payload: IntroMessagePayload) => {
  const supabase = getSupabaseAdminClient();
  const { error } = await supabase
    .from("counselor_intro_messages")
    .insert({
      chat_id: payload.chatId,
      sender_user_id: payload.senderUserId,
      body: payload.body,
      role: payload.role ?? "client"
    });

  if (error) {
    throw error;
  }
};

export type BookingPayment = {
  method: "paypal";
  paypalOrderId: string;
  paypalCaptureId: string | null;
  amountCents: number;
};

// 予約を「確定・支払い済み」にする。支払い（PayPal の確定）が済んだあとにだけ呼ぶこと。
export const confirmBooking = async (bookingId: string, userId: string, payment: BookingPayment) => {
  const supabase = getSupabaseAdminClient();
  const { data: booking, error } = await supabase
    .from("counselor_bookings")
    .select("id, slot_id, client_user_id, price_cents, status")
    .eq("id", bookingId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!booking || booking.client_user_id !== userId) {
    throw new SlotUnavailableError("Booking not found");
  }
  if (booking.status !== "pending") {
    throw new SlotUnavailableError("Booking is not pending");
  }
  if (payment.amountCents !== booking.price_cents) {
    throw new SlotUnavailableError("Payment amount does not match the booking");
  }

  const { error: paymentError } = await supabase.from("counselor_booking_payments").insert({
    booking_id: booking.id,
    amount_cents: payment.amountCents,
    status: "completed",
    metadata: {
      payment_method: payment.method,
      paypal_order_id: payment.paypalOrderId,
      paypal_capture_id: payment.paypalCaptureId
    }
  });
  if (paymentError) {
    throw paymentError;
  }

  if (booking.slot_id) {
    await markSlotStatus(supabase, booking.slot_id, "booked", { held_until: null });
  }

  const { error: updateError } = await supabase
    .from("counselor_bookings")
    .update({ status: "confirmed", payment_status: "paid" })
    .eq("id", booking.id);

  if (updateError) {
    throw updateError;
  }

  const { data: confirmedBooking } = await supabase
    .from("counselor_bookings")
    .select(`
      *,
      counselor:counselors!counselor_bookings_counselor_id_fkey(id, display_name, auth_user_id),
      slot:counselor_slots!counselor_bookings_slot_id_fkey(start_time, end_time)
    `)
    .eq("id", booking.id)
    .single();

  // Send notifications
  if (confirmedBooking) {
    const { data: clientProfile } = await supabase
      .from("profiles")
      .select("id, display_name, avatar_url")
      .eq("id", confirmedBooking.client_user_id)
      .maybeSingle();

    const clientName = clientProfile?.display_name ?? "ユーザー";
    const counselorName = (confirmedBooking.counselor as any)?.display_name ?? "カウンセラー";
    const counselorAuthUserId = (confirmedBooking.counselor as any)?.auth_user_id;
    const slotTime = (confirmedBooking.slot as any)?.start_time 
      ? new Date((confirmedBooking.slot as any).start_time).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })
      : "未定";
    const planLabel = confirmedBooking.plan_type === "single_session" ? "単発セッション" : "月額コース";
    const planTitle = COUNSELOR_PLAN_CONFIGS[confirmedBooking.plan_type]?.title;

    const { data: clientUser } = await supabase.auth.admin.getUserById(confirmedBooking.client_user_id);
    const clientEmail = clientUser?.user?.email ?? null;

    let counselorEmail: string | null = null;
    if (counselorAuthUserId) {
      const { data: counselorUser } = await supabase.auth.admin.getUserById(counselorAuthUserId);
      counselorEmail = counselorUser?.user?.email ?? null;
    }

    // Notify client
    await createNotification({
      userId: confirmedBooking.client_user_id,
      channel: "in_app",
      type: "booking.confirmed",
      category: "booking",
      title: "📅 カウンセリング予約確定",
      body: `${counselorName}先生とのカウンセリングが確定しました。\nプラン: ${planLabel}\n日時: ${slotTime}`,
      data: { booking_id: confirmedBooking.id, counselor_id: confirmedBooking.counselor_id }
    }).catch(err => console.error("Failed to notify client", err));

    // Notify counselor
    if (counselorAuthUserId) {
      await createNotification({
        userId: counselorAuthUserId,
        channel: "in_app",
        type: "booking.new_client",
        category: "booking",
        title: "🎉 新規予約受付",
        body: `${clientName}さんから予約が入りました。\nプラン: ${planLabel}\n日時: ${slotTime}`,
        data: { booking_id: confirmedBooking.id, client_user_id: confirmedBooking.client_user_id }
      }).catch(err => console.error("Failed to notify counselor", err));
    }

    // Notify admin
    await notifyAdmin({
      type: "booking.confirmed.admin",
      category: "booking",
      title: "📅 カウンセリング予約通知",
      body: `クライアント: ${clientName} (${clientEmail ?? "不明"})\nカウンセラー: ${counselorName}\nプラン: ${planLabel}\n日時: ${slotTime}\n金額: ¥${(confirmedBooking.price_cents / 100).toLocaleString()}`,
      data: {
        booking_id: confirmedBooking.id,
        client_user_id: confirmedBooking.client_user_id,
        client_email: clientEmail,
        counselor_id: confirmedBooking.counselor_id,
        plan_type: confirmedBooking.plan_type,
        price_cents: confirmedBooking.price_cents
      }
    }).catch(err => console.error("Failed to notify admin", err));

    if (clientEmail) {
      await sendBookingCreatedEmail(clientEmail, clientName, counselorName, slotTime);
    }

    if (counselorEmail) {
      await sendBookingCounselorNotificationEmail(
        counselorEmail,
        counselorName,
        clientName,
        slotTime,
        planTitle
      );
    }

    const adminEmail = getAdminNotificationEmail();
    if (adminEmail) {
      await sendBookingAdminAlertEmail(adminEmail, counselorName, clientName, slotTime, planTitle);
    }
    return {
      ...confirmedBooking,
      client: clientProfile ?? null
    } as typeof confirmedBooking & { client: typeof clientProfile | null };
  }

  return confirmedBooking;
};

export const getIntroMessages = async (chatId: string, supabase = getSupabaseAdminClient()) => {
  const { data, error } = await supabase
    .from("counselor_intro_messages")
    .select("id, chat_id, sender_user_id, body, role, created_at")
    .eq("chat_id", chatId)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  // Fetch sender profiles separately
  const senderIds = data?.map(m => m.sender_user_id).filter(Boolean) ?? [];
  const profilesMap = new Map();
  
  if (senderIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, display_name, avatar_url")
      .in("id", senderIds);
    
    profiles?.forEach(p => profilesMap.set(p.id, p));
  }

  return (data ?? []).map(msg => ({
    ...msg,
    sender_profile: profilesMap.get(msg.sender_user_id) || null
  })) as IntroChatMessage[];
};

export const closeIntroChat = async (chatId: string, status: IntroChatStatus = "closed") => {
  const supabase = getSupabaseAdminClient();
  const { error } = await supabase
    .from("counselor_intro_chats")
    .update({ status })
    .eq("id", chatId);

  if (error) {
    throw error;
  }
};

export const getCounselorByAuthUser = async (authUserId: string) => {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("counselors")
    .select("id, display_name, slug, avatar_url, bio, specialties, hourly_rate_cents, intro_video_url, is_active, profile_metadata")
    .eq("auth_user_id", authUserId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  return data;
};

export type CounselorDashboardBooking = {
  id: string;
  status: BookingStatus;
  payment_status: string;
  plan_type: CounselorPlanType;
  start_time: string | null;
  end_time: string | null;
  client: {
    id: string;
    display_name: string | null;
  } | null;
  notes: string | null;
  intro_chat_id: string | null;
};

export const listCounselorDashboardBookings = async (counselorId: string): Promise<CounselorDashboardBooking[]> => {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("counselor_bookings")
    .select(
      `
        id,
        status,
        payment_status,
        plan_type,
        notes,
        intro_chat_id,
        client_user_id,
        slot:counselor_slots(start_time, end_time)
      `
    )
    .eq("counselor_id", counselorId)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    throw error;
  }

  // Fetch client profiles separately
  const clientIds = data?.map(b => b.client_user_id).filter(Boolean) ?? [];
  const clientsMap = new Map();
  
  if (clientIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, display_name")
      .in("id", clientIds);
    
    profiles?.forEach(p => clientsMap.set(p.id, p));
  }

  return (data ?? []).map((booking) => ({
    id: booking.id,
    status: booking.status,
    payment_status: booking.payment_status,
    notes: booking.notes,
    intro_chat_id: booking.intro_chat_id,
    plan_type: booking.plan_type,
    start_time: booking.slot?.start_time ?? null,
    end_time: booking.slot?.end_time ?? null,
    client: clientsMap.get(booking.client_user_id) || { id: booking.client_user_id, display_name: null }
  }));
};

type ListAllBookingsOptions = {
  limit?: number;
  status?: BookingStatus;
  paymentStatus?: string;
  counselorId?: string | null;
  clientId?: string | null;
};

export const listAllBookings = async (options: ListAllBookingsOptions = {}) => {
  const supabase = getSupabaseAdminClient();
  let query = supabase
    .from("counselor_bookings")
    .select(`
      *,
      counselor:counselors(id, display_name, slug),
      slot:counselor_slots(start_time, end_time)
    `)
    .order("created_at", { ascending: false })
    .limit(options.limit ?? 200);

  if (options.status) {
    query = query.eq("status", options.status);
  }

  if (options.paymentStatus) {
    query = query.eq("payment_status", options.paymentStatus);
  }

  if (options.counselorId) {
    query = query.eq("counselor_id", options.counselorId);
  }

  if (options.clientId) {
    query = query.eq("client_user_id", options.clientId);
  }

  const { data, error } = await query;

  if (error) throw error;

  const bookings = data ?? [];
  const clientIds = [...new Set(bookings.map((booking) => booking.client_user_id).filter(Boolean))];
  const clientMap = new Map<string, { id: string; display_name: string | null }>();

  if (clientIds.length > 0) {
    const { data: clients } = await supabase
      .from("profiles")
      .select("id, display_name")
      .in("id", clientIds);

    clients?.forEach((client) => {
      clientMap.set(client.id, { id: client.id, display_name: client.display_name });
    });
  }

  return bookings.map((booking) => ({
    ...booking,
    client: clientMap.get(booking.client_user_id) ?? null
  }));
};

export const getAdminBookingSummary = async (): Promise<AdminBookingSummary> => {
  const supabase = getSupabaseAdminClient();

  const { data: summaryRow, error: summaryError } = await supabase
    .from("admin_counselor_booking_summary")
    .select("*")
    .maybeSingle();

  if (summaryError) {
    throw summaryError;
  }

  const summary: AdminSummaryRow = summaryRow ?? {
    total_bookings: 0,
    pending_bookings: 0,
    confirmed_bookings: 0,
    completed_bookings: 0,
    cancelled_bookings: 0,
    paid_bookings: 0,
    total_revenue_cents: 0
  };

  const { data: monthlyRows, error: monthlyError } = await supabase
    .from("admin_counselor_booking_monthly")
    .select("*")
    .order("month", { ascending: false });

  if (monthlyError) {
    throw monthlyError;
  }

  return {
    totalBookings: Number(summary.total_bookings ?? 0),
    pendingBookings: Number(summary.pending_bookings ?? 0),
    confirmedBookings: Number(summary.confirmed_bookings ?? 0),
    completedBookings: Number(summary.completed_bookings ?? 0),
    cancelledBookings: Number(summary.cancelled_bookings ?? 0),
    paidBookings: Number(summary.paid_bookings ?? 0),
    totalRevenueCents: Number(summary.total_revenue_cents ?? 0),
    monthly: (monthlyRows ?? []).map((row) => {
      const monthly = row as AdminMonthlyRow;
      return {
        month: monthly.month,
        revenueCents: Number(monthly.revenue_cents ?? 0),
        bookingCount: Number(monthly.booking_count ?? 0)
      };
    })
  };
};

export const adminCancelBooking = async (bookingId: string) => {
  const supabase = getSupabaseAdminClient();
  const { data: booking, error } = await supabase
    .from("counselor_bookings")
    .select("id, slot_id, status, price_cents, client_user_id, payment_status")
    .eq("id", bookingId)
    .single();

  if (error) throw error;
  if (!booking) throw new Error("Booking not found");

  // Release slot if applicable
  if (booking.slot_id) {
    await markSlotStatus(supabase, booking.slot_id, "available", { held_until: null });
  }

  const { error: cancelError } = await supabase
    .from("counselor_bookings")
    .update({ status: "cancelled" })
    .eq("id", bookingId);

  if (cancelError) throw cancelError;

  // 返金は自動では行わない。支払い済みなら運営に知らせる。
  if (booking.payment_status === "paid") {
    await notifyRefundNeeded(bookingId, booking.price_cents, "運営によるキャンセル");
  }

  // Return booking for email notification
  const { data: cancelledBooking } = await supabase
    .from("counselor_bookings")
    .select(`
      *,
      counselor:counselors(display_name),
      slot:counselor_slots(start_time, end_time)
    `)
    .eq("id", bookingId)
    .single();

  const { data: clientProfile } = await supabase
    .from("profiles")
    .select("id, display_name")
    .eq("id", booking.client_user_id)
    .maybeSingle();

  return {
    ...cancelledBooking,
    client: clientProfile ?? null
  };
};

export const listUserBookings = async (userId: string) => {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("counselor_bookings")
    .select(`
      *,
      counselor:counselors(display_name, avatar_url, slug),
      slot:counselor_slots(start_time, end_time)
    `)
    .eq("client_user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((booking) => ({
    ...booking,
    start_time: booking.slot?.start_time ?? null,
    end_time: booking.slot?.end_time ?? null
  }));
};

export const createSlot = async (counselorId: string, startTime: string, endTime: string) => {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("counselor_slots")
    .insert({
      counselor_id: counselorId,
      start_time: startTime,
      end_time: endTime,
      status: "available"
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getSlot = async (slotId: string) => {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("counselor_slots")
    .select("id, counselor_id, status")
    .eq("id", slotId)
    .single();

  if (error) throw error;
  return data;
};

export const deleteSlot = async (slotId: string) => {
  const supabase = getSupabaseAdminClient();
  // Only delete if available
  const { error } = await supabase
    .from("counselor_slots")
    .delete()
    .eq("id", slotId)
    .eq("status", "available");

  if (error) throw error;
};
