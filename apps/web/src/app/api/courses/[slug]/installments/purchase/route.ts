import { NextResponse } from "next/server";

// サイト内のウォレットとポイントは終了（支払いは PayPal の直接決済）。残高のデータは残している。
const closed = () =>
  NextResponse.json({ error: "ウォレットとポイントは終了しました。" }, { status: 410 });

export async function POST() {
  return closed();
}
