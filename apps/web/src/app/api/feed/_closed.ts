import { NextResponse } from "next/server";

// 掲示板（みんなの日記）は終了。データは残したまま、読み書きの入口だけ閉じている。
export const feedClosedResponse = () =>
  NextResponse.json({ error: "掲示板は終了しました。", code: "feed_closed" }, { status: 410 });
