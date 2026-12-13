import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import type { DiaryVisibility } from "@tape/supabase";
import { createSupabaseRouteClient } from "@/lib/supabase/route-client";
import { getRouteUser, SupabaseAuthUnavailableError } from "@/lib/supabase/auth-helpers";
import {
  createDiaryEntry,
  listDiaryEntries,
  type DiaryFeelingInput
} from "@/server/services/diary";
import { markResultPostedForDate } from "@/server/services/self-esteem-test";
import { scheduleDiaryAiCommentJob } from "@/server/services/diary-ai-comments";
import { awardPoints } from "@/server/services/points";
import { recordReferralDiaryDay } from "@/server/services/referrals";
import { updateMindTree } from "@/server/services/mind-tree";
import { entrySchema, scopeSchema } from "./_schemas";

const handleAuthError = (error: unknown) => {
  if (error instanceof SupabaseAuthUnavailableError) {
    return NextResponse.json(
      { error: "Authentication service is temporarily unavailable. Please try again later." },
      { status: 503 }
    );
  }
  return null;
};

const requireUser = async (
  supabase: ReturnType<typeof createSupabaseRouteClient>,
  context: string,
  accessToken?: string | null
) => {
  try {
    const user = await getRouteUser(supabase, context, accessToken ?? undefined);
    if (!user) {
      return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }), user: null };
    }
    return { response: null, user };
  } catch (error) {
    const response = handleAuthError(error);
    if (response) {
      return { response, user: null };
    }
    throw error;
  }
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const scopeParam = searchParams.get("scope");
  const parsedScope = scopeSchema.safeParse(scopeParam);
  const scope = parsedScope.success ? parsedScope.data : "me";
  const limitParam = Number(searchParams.get("limit"));
  const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 100) : undefined;

  const authHeader = request.headers.get("authorization");
  const accessToken = authHeader?.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7)
    : null;

  const cookieStore = cookies();
  const supabase = createSupabaseRouteClient(cookieStore, request.headers);

  let userId: string | undefined;
  if (scope === "me") {
    const { response, user } = await requireUser(supabase, "Diary entries list", accessToken);
    if (response) {
      return response;
    }
    userId = user!.id;
  }

  try {
    const entries = await listDiaryEntries(supabase, {
      scope,
      userId,
      limit: limit ?? (scope === "public" ? 30 : 50)
    });
    return NextResponse.json({ entries });
  } catch (error) {
    console.error("Failed to list diary entries", error);
    return NextResponse.json({ error: "Failed to load diary entries" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization");
  const accessToken = authHeader?.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7)
    : null;

  const cookieStore = cookies();
  const supabase = createSupabaseRouteClient(cookieStore, request.headers);

  const { response, user } = await requireUser(supabase, "Diary entry create", accessToken);
  if (response) {
    return response;
  }

  const body = await request.json().catch(() => null);
  const parsed = entrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid diary entry payload" }, { status: 400 });
  }

  const data = parsed.data;
  const feelings = (data.feelings ?? []) as DiaryFeelingInput[];
  // 掲示板（みんなの日記）は終了。「public」で届いても非公開として保存する。
  const requestedVisibility = (data.visibility ?? "private") as DiaryVisibility;
  const visibility: DiaryVisibility = requestedVisibility === "public" ? "private" : requestedVisibility;
  const published_at = null;

  try {
    const entry = await createDiaryEntry(supabase, user!.id, {
      title: data.title ?? null,
      content: data.content,
      mood_score: data.moodScore,
      mood_label: data.moodLabel ?? null,
      mood_color: data.moodColor ?? null,
      energy_level: data.energyLevel,
      emotion_label: data.emotionLabel ?? null,
      event_summary: data.eventSummary ?? null,
      realization: data.realization ?? null,
      self_esteem_score: data.selfEsteemScore ?? null,
      worthlessness_score: data.worthlessnessScore ?? null,
      visibility,
      journal_date: data.journalDate,
      published_at,
      is_ai_comment_public: data.isAiCommentPublic ?? false,
      is_counselor_comment_public: data.isCounselorCommentPublic ?? false,
      is_shareable: false
    }, feelings);

    if (entry) {
      try {
        await awardPoints({ userId: user!.id, action: "diary_post", referenceId: entry.id });
      } catch (awardError) {
        console.error("Failed to award diary points", awardError);
      }

      try {
        await updateMindTree(user!.id, {
          emotion_key: entry.emotion_label,
          emotion_intensity: null,
          self_esteem_delta: entry.self_esteem_score ?? null,
          is_ai_assisted: Boolean(data.selfEsteemTestDate)
        });
      } catch (mindTreeError) {
        console.error("Failed to update mind tree", mindTreeError);
      }

      if (entry.journal_date) {
        try {
          await recordReferralDiaryDay(user!.id, entry.journal_date);
        } catch (referralError) {
          console.error("Failed to record referral day", referralError);
        }
      }

      try {
        await scheduleDiaryAiCommentJob({
          entryId: entry.id,
          userId: user!.id,
          content: entry.content ?? ""
        });
      } catch (schedulerError) {
        console.error("Failed to schedule diary AI comment", schedulerError);
      }

      const testDateForLinkage = data.selfEsteemTestDate ?? entry?.journal_date ?? null;
      if (entry && testDateForLinkage) {
        try {
          await markResultPostedForDate(supabase, user!.id, testDateForLinkage, entry.id);
        } catch (markError) {
          console.error("Failed to link self esteem test result", markError);
        }
      }
    }

    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error("Failed to create diary entry", error);
    return NextResponse.json({ error: "Failed to create diary entry" }, { status: 500 });
  }
}
