/** サブスクリプション管理 — トライアル・課金チェック */

import { supabase } from "./supabase.js";

export type AccessStatus = "trial" | "active" | "expired";

export interface AccessResult {
  status: AccessStatus;
  trialRemainingDays?: number;
}

export async function checkAccess(sessionId: string): Promise<AccessResult> {
  const { data, error } = await supabase
    .from("line_bot_subscriptions")
    .select("status, trial_ends_at, current_period_end")
    .eq("session_id", sessionId)
    .maybeSingle();

  if (error || !data) {
    // サブスク未作成 = 新規ユーザー（ensureSessionで作られるはず）
    return { status: "trial", trialRemainingDays: 7 };
  }

  const now = new Date();

  // アクティブなサブスクリプション
  if (data.status === "active") {
    const periodEnd = data.current_period_end
      ? new Date(data.current_period_end)
      : null;
    if (!periodEnd || periodEnd > now) {
      return { status: "active" };
    }
    // 期間切れ
    return { status: "expired" };
  }

  // キャンセル済み — current_period_end まではアクセス可能
  if (data.status === "cancelled") {
    const periodEnd = data.current_period_end
      ? new Date(data.current_period_end)
      : null;
    if (periodEnd && periodEnd > now) {
      return { status: "active" };
    }
    return { status: "expired" };
  }

  // トライアル期間チェック
  if (data.status === "trial") {
    const trialEnds = new Date(data.trial_ends_at);
    if (now < trialEnds) {
      const remainingMs = trialEnds.getTime() - now.getTime();
      const remainingDays = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
      return { status: "trial", trialRemainingDays: remainingDays };
    }
    // トライアル期間終了
    return { status: "expired" };
  }

  return { status: "expired" };
}

// 2026-12: 有料の月額プランは終了。ミシェルへの相談は「ミシェルのLINE相談室」（@231bgxmq・無料）に一本化した。
// このボットは引退予定のため、有料プランの案内は出さない。
const NEW_LINE_URL = "https://line.me/R/ti/p/%40231bgxmq";

export function buildTrialNotice(
  _displayName: string | null,
  _remainingDays: number,
): string | null {
  return null;
}

export function buildExpiredMessage(
  displayName: string | null,
  _sessionId: string,
): string {
  const name = displayName ?? "あなた";
  return (
    `${name}さん、こちらのアカウントでの相談は終了しました。\n\n` +
    `ミシェルへの相談は、新しい「ミシェルのLINE相談室」で、無料で続けられます 🌸\n\n` +
    `→ ${NEW_LINE_URL}`
  );
}
