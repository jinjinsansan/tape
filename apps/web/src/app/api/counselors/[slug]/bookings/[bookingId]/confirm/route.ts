import { NextResponse } from "next/server";

// ウォレット残高での支払いは終了。支払いは PayPal の直接決済（../paypal）で行う。
export async function POST() {
  return NextResponse.json({ error: "この支払い方法は終了しました。PayPal でお支払いください。" }, { status: 410 });
}
