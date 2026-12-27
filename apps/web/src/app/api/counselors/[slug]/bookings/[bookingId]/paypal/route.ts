import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

import { createSupabaseRouteClient } from "@/lib/supabase/route-client";
import { getRouteUser } from "@/lib/supabase/auth-helpers";
import { ordersController } from "@/lib/paypal";
import { getSupabaseAdminClient } from "@/server/supabase";
import { confirmBooking, SlotUnavailableError } from "@/server/services/counselors";
import { notifyAdmin } from "@/server/services/notifications";

export const dynamic = "force-dynamic";

// カウンセリング予約の支払い（PayPal の直接決済）。
// POST  : 予約の金額で PayPal の注文を作る
// PATCH : 支払いを確定し、予約を「確定・支払い済み」にする
// 金額は必ずサーバー側で予約（counselor_bookings.price_cents）から決める。

const paramsSchema = z.object({ slug: z.string().min(1), bookingId: z.string().uuid() });
const captureSchema = z.object({ orderId: z.string().min(1).max(64) });

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://namisapo.app").replace(/\/$/, "");

type RouteContext = { params: Promise<{ slug: string; bookingId: string }> };

const loadPendingBooking = async (bookingId: string, userId: string) => {
  const supabase = getSupabaseAdminClient();
  const { data: booking, error } = await supabase
    .from("counselor_bookings")
    .select("id, client_user_id, price_cents, currency, status, payment_status")
    .eq("id", bookingId)
    .maybeSingle();

  if (error) throw error;
  if (!booking || booking.client_user_id !== userId) {
    return { booking: null, response: NextResponse.json({ error: "予約が見つかりません" }, { status: 404 }) };
  }
  if (booking.status !== "pending" || booking.payment_status === "paid") {
    return {
      booking: null,
      response: NextResponse.json({ error: "この予約は支払いできる状態ではありません" }, { status: 409 })
    };
  }
  if (booking.currency !== "JPY" || booking.price_cents <= 0 || booking.price_cents % 100 !== 0) {
    return { booking: null, response: NextResponse.json({ error: "金額が正しくありません" }, { status: 400 }) };
  }
  return { booking, response: null };
};

const getUserId = async () => {
  const supabase = createSupabaseRouteClient(await cookies());
  const user = await getRouteUser(supabase, "Counselor booking PayPal");
  return user?.id ?? null;
};

export async function POST(_: Request, context: RouteContext) {
  const parsedParams = paramsSchema.safeParse((await context.params));
  if (!parsedParams.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { bookingId } = parsedParams.data;

  try {
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { booking, response } = await loadPendingBooking(bookingId, userId);
    if (!booking) return response!;

    const amountYen = String(booking.price_cents / 100);

    const { result } = await ordersController.createOrder({
      body: {
        intent: "CAPTURE",
        purchaseUnits: [
          {
            amount: { currencyCode: "JPY", value: amountYen },
            description: "namisapo カウンセリング",
            customId: booking.id
          }
        ],
        applicationContext: {
          brandName: "namisapo",
          landingPage: "NO_PREFERENCE",
          userAction: "PAY_NOW",
          returnUrl: `${SITE_URL}/mypage/bookings/${booking.id}`,
          cancelUrl: `${SITE_URL}/mypage/bookings/${booking.id}`
        }
      }
    } as never);

    if (!result?.id) {
      throw new Error("PayPal order was not created");
    }

    return NextResponse.json({ orderId: result.id });
  } catch (error) {
    console.error("Failed to create PayPal order for booking", error);
    return NextResponse.json({ error: "決済の準備に失敗しました" }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const parsedParams = paramsSchema.safeParse((await context.params));
  const parsedBody = captureSchema.safeParse(await request.json().catch(() => null));
  if (!parsedParams.success || !parsedBody.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const { bookingId } = parsedParams.data;
  const { orderId } = parsedBody.data;

  let userId: string | null = null;
  try {
    userId = await getUserId();
  } catch (error) {
    console.error("Failed to authenticate booking payment", error);
    return NextResponse.json({ error: "認証に失敗しました" }, { status: 503 });
  }
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // お金を動かす前に、予約がまだ支払い待ちか・注文がこの予約のものかを確かめる
    const { booking, response } = await loadPendingBooking(bookingId, userId);
    if (!booking) return response!;

    const expectedYen = booking.price_cents / 100;

    const { result: order } = await ordersController.getOrder({ id: orderId } as never);
    const orderUnit = order?.purchaseUnits?.[0];
    if (
      !orderUnit ||
      orderUnit.customId !== booking.id ||
      orderUnit.amount?.currencyCode !== "JPY" ||
      Number(orderUnit.amount?.value) !== expectedYen
    ) {
      return NextResponse.json({ error: "この注文はこの予約のものではありません" }, { status: 400 });
    }

    const { result } = await ordersController.captureOrder({ id: orderId, prefer: "return=representation" } as never);
    if (result?.status !== "COMPLETED") {
      return NextResponse.json({ error: "支払いが完了しませんでした" }, { status: 400 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const capture = (result.purchaseUnits?.[0] as any)?.payments?.captures?.[0];
    const captureId: string | null = capture?.id ?? null;

    try {
      const confirmed = await confirmBooking(bookingId, userId, {
        method: "paypal",
        paypalOrderId: orderId,
        paypalCaptureId: captureId,
        amountCents: booking.price_cents
      });
      return NextResponse.json({ success: true, booking: confirmed });
    } catch (confirmError) {
      // 支払いは済んだのに予約を確定できなかった。人の手で確認・返金が要る。
      console.error("Payment captured but booking confirmation failed", { bookingId, orderId, captureId, confirmError });
      await notifyAdmin({
        type: "booking.payment_needs_review.admin",
        category: "booking",
        title: "⚠️ 支払い済みの予約を確定できませんでした",
        body: `PayPal の支払いは完了しましたが、予約の確定に失敗しました。確認と、必要なら返金をお願いします。\n予約ID: ${bookingId}\nPayPal 注文ID: ${orderId}\n金額: ¥${expectedYen.toLocaleString()}`,
        data: { booking_id: bookingId, paypal_order_id: orderId, paypal_capture_id: captureId }
      }).catch((err) => console.error("Failed to notify admin", err));

      const message =
        confirmError instanceof SlotUnavailableError
          ? "お支払いは完了しましたが、予約を確定できませんでした。運営から連絡します。"
          : "お支払いは完了しましたが、処理中に問題が起きました。運営から連絡します。";
      return NextResponse.json({ error: message, paymentCaptured: true }, { status: 500 });
    }
  } catch (error) {
    console.error("Failed to capture PayPal order for booking", error);
    return NextResponse.json({ error: "決済に失敗しました" }, { status: 500 });
  }
}
