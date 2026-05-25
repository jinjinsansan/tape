/** X自動投稿 Cronエンドポイント — 完全停止済み */
import { NextResponse } from "next/server";

export async function GET(_request: Request) {
  console.log("[X Auto Post] DISABLED");
  return NextResponse.json({
    disabled: true,
    message: "X auto post has been stopped",
  });
}
