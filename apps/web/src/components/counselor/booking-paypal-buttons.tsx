"use client";

import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";

type Props = {
  slug: string;
  bookingId: string;
  onPaid: () => void;
  onError: (message: string) => void;
};

// カウンセリング予約の支払いボタン（PayPal の直接決済）。金額はサーバーが予約から決める。
export function BookingPayPalButtons({ slug, bookingId, onPaid, onError }: Props) {
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  if (!clientId) {
    return <p className="text-xs text-tape-pink">決済の準備ができていません。時間をおいてお試しください。</p>;
  }

  const endpoint = `/api/counselors/${slug}/bookings/${bookingId}/paypal`;

  return (
    <PayPalScriptProvider options={{ clientId, currency: "JPY" }}>
      <PayPalButtons
        style={{ layout: "vertical", label: "pay" }}
        forceReRender={[bookingId]}
        createOrder={async () => {
          const res = await fetch(endpoint, { method: "POST" });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.orderId) {
            const message = data?.error ?? "決済の準備に失敗しました";
            onError(message);
            throw new Error(message);
          }
          return data.orderId as string;
        }}
        onApprove={async (data) => {
          const res = await fetch(endpoint, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: data.orderID })
          });
          const payload = await res.json().catch(() => ({}));
          if (!res.ok) {
            onError(payload?.error ?? "決済に失敗しました");
            return;
          }
          onPaid();
        }}
        onError={(err) => {
          console.error("PayPal error", err);
          onError("決済でエラーが起きました。もう一度お試しください。");
        }}
      />
    </PayPalScriptProvider>
  );
}
