/** PayPal Webhook — サブスクリプションイベント処理 */

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { lookupSubscription } from "@/lib/paypal-billing";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 次の請求日を期限にする。PayPal が返さない時だけ 1 か月後 */
function periodEndOf(next?: string): string {
  const t = next ? new Date(next) : null;
  if (t && !Number.isNaN(t.getTime()) && t.getTime() > Date.now()) return t.toISOString();
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  return d.toISOString();
}

/** DB の失敗は 500 で返し、PayPal にもう一度送らせる */
function must(res: { error: unknown }) {
  if (res.error) throw res.error;
}

// この入口はだれでも呼べるので、届いた中身は信じない。
// 使うのは契約の番号だけで、状態・会員・期限は PayPal 本体に聞き直した答えで決める。
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const eventType = String(body.event_type ?? "");
  const resource = (body.resource ?? {}) as Record<string, unknown>;
  const HANDLED = [
    "BILLING.SUBSCRIPTION.ACTIVATED",
    "PAYMENT.SALE.COMPLETED",
    "BILLING.SUBSCRIPTION.CANCELLED",
    "BILLING.SUBSCRIPTION.SUSPENDED",
  ];
  if (!HANDLED.includes(eventType)) return NextResponse.json({ status: "ok" });

  const subscriptionId = eventType === "PAYMENT.SALE.COMPLETED" ? resource.billing_agreement_id : resource.id;
  // 定期課金でない支払いには契約の番号が無い
  if (typeof subscriptionId !== "string" || !/^I-[A-Z0-9]{6,30}$/.test(subscriptionId)) {
    return NextResponse.json({ status: "ignored" });
  }

  try {
    const sub = await lookupSubscription(subscriptionId);
    if (!sub) {
      console.warn("[PayPal Webhook] PayPal に無い契約の知らせを無視しました");
      return NextResponse.json({ status: "ignored" });
    }
    console.log(`[PayPal Webhook] ${eventType} ${subscriptionId} (PayPal: ${sub.status})`);

    switch (eventType) {
      // サブスクリプション有効化
      case "BILLING.SUBSCRIPTION.ACTIVATED": {
        if (sub.status !== "ACTIVE") return NextResponse.json({ status: "ignored" });
        // custom_id は `${sessionId}` か `${sessionId}:${plan}`
        const sessionId = sub.custom_id?.split(":")[0];
        const values = {
          status: "active",
          paypal_subscription_id: subscriptionId,
          current_period_start: new Date().toISOString(),
          current_period_end: periodEndOf(sub.billing_info?.next_billing_time),
        };
        const q = supabase.from("line_bot_subscriptions").update(values);
        must(
          sessionId && UUID.test(sessionId)
            ? await q.or(`session_id.eq.${sessionId},paypal_subscription_id.eq.${subscriptionId}`)
            : await q.eq("paypal_subscription_id", subscriptionId),
        );
        break;
      }

      // 定期課金成功
      case "PAYMENT.SALE.COMPLETED": {
        if (sub.status !== "ACTIVE") return NextResponse.json({ status: "ignored" });
        must(
          await supabase
            .from("line_bot_subscriptions")
            .update({
              status: "active",
              current_period_start: new Date().toISOString(),
              current_period_end: periodEndOf(sub.billing_info?.next_billing_time),
            })
            .eq("paypal_subscription_id", subscriptionId),
        );
        break;
      }

      // サブスクリプションキャンセル
      case "BILLING.SUBSCRIPTION.CANCELLED":
      case "BILLING.SUBSCRIPTION.SUSPENDED": {
        if (!["CANCELLED", "SUSPENDED", "EXPIRED"].includes(sub.status)) return NextResponse.json({ status: "ignored" });
        {
          must(
            await supabase
              .from("line_bot_subscriptions")
              .update({ status: "cancelled" })
              .eq("paypal_subscription_id", subscriptionId),
          );

          console.log(`[PayPal Webhook] Subscription cancelled: ${subscriptionId}`);

          // 管理者に通知
          const botToken = process.env.TELEGRAM_BOT_TOKEN;
          const chatId = process.env.TELEGRAM_NOTIFY_CHAT_ID;
          if (botToken && chatId) {
            await fetch(
              `https://api.telegram.org/bot${botToken}/sendMessage`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  chat_id: chatId,
                  text: `⚠️ <b>サブスクキャンセル</b>\n\nPayPal: ${subscriptionId}`,
                  parse_mode: "HTML",
                }),
              },
            ).catch(() => {});
          }
        }
        break;
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("[PayPal Webhook] Error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
