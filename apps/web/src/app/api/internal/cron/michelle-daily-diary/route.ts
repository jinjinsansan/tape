import { NextResponse } from "next/server";

const CRON_SECRET = process.env.CRON_SECRET ?? process.env.DIARY_AI_CRON_SECRET;

const authorizeCron = (request: Request) => {
  if (!CRON_SECRET) {
    return true;
  }

  const header = request.headers.get("x-cron-secret");
  if (header && header === CRON_SECRET) {
    return true;
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader === `Bearer ${CRON_SECRET}`) {
    return true;
  }

  return false;
};

export async function POST(request: Request) {
  if (!authorizeCron(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 掲示板（みんなの日記）は終了したので、毎朝の公開投稿は止めている（定時実行も vercel.json から外した）。
  // 再開するときは postDailyMichelleDiaryEntry（@/server/services/daily-michelle-diary）を呼び直す。
  return NextResponse.json({ success: false, skipped: "feed_closed" });
}

export async function GET(request: Request) {
  return POST(request);
}
