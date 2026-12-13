import { NextResponse } from "next/server";

// この入口は、支払いなしで自分のウォレットに残高を足せたため止めている（2026-12-13）。
// 入金は PayPal 経由（/api/wallet/paypal/create-order → capture-order）だけ。
export async function POST() {
  return NextResponse.json({ error: "この入金方法は終了しました。" }, { status: 410 });
}
