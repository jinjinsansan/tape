import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/server/supabase";
import { getRouteUser } from "@/server/auth";
import { ordersController } from "@/lib/paypal";
import { createNotification, notifyAdmin } from "@/server/services/notifications";

export const dynamic = "force-dynamic";

// PayPal のクライアントは、ウォレットのチャージ（本番で動いている）と同じ @/lib/paypal を使う。
// 以前はここで別の環境変数（PAYPAL_CLIENT_ID_LIVE など）から作り、SDK に無いメソッド
// （ordersCreate / ordersCapture）を呼んでいたため、購入が動かなかった。

/**
 * Create PayPal order for course purchase
 */
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  try {
    const { slug } = params;
    const supabase = getSupabaseAdminClient();
    const user = await getRouteUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    // Get course info
    const { data: courseData, error: courseError } = await supabase
      .from("learning_courses")
      .select("id, title, price, currency, published")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();

    if (courseError || !courseData) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    if (courseData.price === 0) {
      return NextResponse.json({ error: "This course is free" }, { status: 400 });
    }

    // Check if already purchased
    const { data: existingPurchase } = await supabase
      .from("course_purchases")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", courseData.id)
      .eq("status", "completed")
      .maybeSingle();

    if (existingPurchase) {
      return NextResponse.json({ error: "Course already purchased" }, { status: 400 });
    }

    // Create PayPal order
    const collect = {
      body: {
        intent: "CAPTURE",
        purchaseUnits: [
          {
            amount: {
              currencyCode: courseData.currency,
              value: courseData.price.toString()
            },
            description: courseData.title
          }
        ]
      }
    };

    const { result } = await ordersController.createOrder(collect as any);

    if (!result?.id) {
      throw new Error("Failed to create PayPal order");
    }

    return NextResponse.json({ orderId: result.id });
  } catch (error) {
    console.error("Failed to create PayPal order:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}

/**
 * Capture PayPal payment and record purchase
 */
export async function PATCH(req: Request, { params }: { params: { slug: string } }) {
  try {
    const { slug } = params;
    const { orderId } = await req.json();

    if (!orderId) {
      return NextResponse.json({ error: "Order ID required" }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();
    const user = await getRouteUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    // Get course info
    const { data: courseData, error: courseError } = await supabase
      .from("learning_courses")
      .select("id, title, price, currency, published")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();

    if (courseError || !courseData) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // Capture PayPal order
    if (courseData.price === 0) {
      return NextResponse.json({ error: "This course is free" }, { status: 400 });
    }

    // 二重の記録を防ぐ（同じ注文・すでに購入済み）
    const { data: existingPurchase } = await supabase
      .from("course_purchases")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", courseData.id)
      .eq("status", "completed")
      .maybeSingle();

    if (existingPurchase) {
      return NextResponse.json({ success: true, message: "Course already purchased" });
    }

    const collect = {
      id: orderId,
      prefer: "return=representation"
    };

    const { result } = await ordersController.captureOrder(collect);

    if (result?.status !== "COMPLETED") {
      throw new Error("Failed to capture PayPal order");
    }

    // Extract payment amount
    const purchaseUnit = result.purchaseUnits?.[0];
    const capturedAmount = purchaseUnit?.payments?.captures?.[0]?.amount ?? purchaseUnit?.amount;

    if (!capturedAmount) {
      // 支払いは済んでいるのに金額が読めない。記録できないので、管理者が手で確かめる。
      console.error("PayPal capture succeeded but amount is missing", { orderId, courseId: courseData.id, userId: user.id });
      throw new Error("Invalid payment amount");
    }

    // ほかの用途（ウォレットのチャージなど）で作った安い注文で、講座を買えないようにする
    const paidValue = Number(capturedAmount.value ?? "0");
    if (capturedAmount.currencyCode !== courseData.currency || !(paidValue >= Number(courseData.price))) {
      console.error("PayPal captured amount does not match course price", {
        orderId,
        courseId: courseData.id,
        userId: user.id,
        paid: capturedAmount,
        price: courseData.price,
        currency: courseData.currency
      });
      return NextResponse.json({ error: "お支払い金額が講座の価格と合いません。お問い合わせください。" }, { status: 400 });
    }

    // Record purchase in database
    const { error: purchaseError } = await supabase.from("course_purchases").insert({
      user_id: user.id,
      course_id: courseData.id,
      amount: parseInt(capturedAmount.value || "0"),
      currency: capturedAmount.currencyCode || courseData.currency,
      payment_method: "paypal",
      payment_id: orderId,
      status: "completed",
      metadata: {
        paypal_order_id: orderId,
        paypal_capture_id: purchaseUnit?.payments?.captures?.[0]?.id
      }
    });

    if (purchaseError) {
      console.error("Failed to record purchase:", purchaseError);
      // Payment was successful but recording failed - this needs manual intervention
      throw new Error("Payment succeeded but failed to record purchase");
    }

    // Get user email
    const { data: userData } = await supabase.auth.admin.getUserById(user.id);
    const userEmail = userData?.user?.email ?? "不明";

    // Send notification to user
    await createNotification({
      userId: user.id,
      channel: "in_app",
      type: "course.purchased",
      category: "other",
      title: "🎓 コース購入完了",
      body: `「${courseData.title}」の購入が完了しました。\n金額: ${capturedAmount.currencyCode} ${capturedAmount.value}`,
      data: {
        course_id: courseData.id,
        course_title: courseData.title,
        amount: capturedAmount.value,
        currency: capturedAmount.currencyCode
      }
    }).catch(err => console.error("Failed to notify user", err));

    // Send notification to admin
    await notifyAdmin({
      type: "course.purchased.admin",
      category: "other",
      title: "🎓 コース購入通知",
      body: `ユーザー: ${userEmail}\nコース: ${courseData.title}\n金額: ${capturedAmount.currencyCode} ${capturedAmount.value}\nPayPal Order ID: ${orderId}`,
      data: {
        user_id: user.id,
        user_email: userEmail,
        course_id: courseData.id,
        course_title: courseData.title,
        course_slug: slug,
        amount: capturedAmount.value,
        currency: capturedAmount.currencyCode,
        paypal_order_id: orderId
      }
    }).catch(err => console.error("Failed to notify admin", err));

    return NextResponse.json({
      success: true,
      message: "Course purchased successfully"
    });
  } catch (error) {
    console.error("Failed to capture payment:", error);
    return NextResponse.json({ error: "Failed to process payment" }, { status: 500 });
  }
}
