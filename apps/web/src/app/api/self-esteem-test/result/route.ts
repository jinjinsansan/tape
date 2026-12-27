import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { createSupabaseRouteClient } from "@/lib/supabase/route-client";
import { getRouteUser } from "@/lib/supabase/auth-helpers";
import { getTodayResultSummary } from "@/server/services/self-esteem-test";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const supabase = createSupabaseRouteClient(cookieStore, request.headers);
  const user = await getRouteUser(supabase, "Self esteem result");
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await getTodayResultSummary(supabase, user.id);
    if (!summary) {
      return NextResponse.json({ error: "Result not found" }, { status: 404 });
    }
    return NextResponse.json(summary);
  } catch (error) {
    console.error("Failed to load self esteem result", error);
    return NextResponse.json({ error: "Failed to load result" }, { status: 500 });
  }
}
