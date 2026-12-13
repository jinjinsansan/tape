import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";

import { AuthGate } from "@/components/auth-gate";
import { HomeContent } from "@/components/home-content";
import { fetchNamisapoNews } from "@/lib/namisapo";
import { fetchYouTubeChannelFeeds } from "@/lib/youtube-channels";
import { createSupabaseRouteClient } from "@/lib/supabase/route-client";
import { getRouteUser, SupabaseAuthUnavailableError } from "@/lib/supabase/auth-helpers";

export default async function Home() {
  const cookieStore = cookies();
  const supabase = createSupabaseRouteClient(cookieStore);
  let sessionUser: User | null = null;
  let viewerRole: string | null = null;
  let authUnavailable = false;

  try {
    sessionUser = await getRouteUser(supabase, "Home page");
    if (sessionUser) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", sessionUser.id)
        .maybeSingle();
      viewerRole = profile?.role ?? null;
    }
  } catch (error) {
    if (error instanceof SupabaseAuthUnavailableError) {
      authUnavailable = true;
      console.error("Supabase auth unavailable on Home page", error);
    } else {
      throw error;
    }
  }

  // ログインしていない人には、ログイン画面の代わりに着地ページを見せる
  if (!sessionUser && !authUnavailable) {
    redirect("/start");
  }

  const [newsItems, youtubeChannels] = await Promise.all([fetchNamisapoNews(4), fetchYouTubeChannelFeeds(4)]);

  return (
    <AuthGate initialUser={sessionUser}>
      <HomeContent newsItems={newsItems} viewerRole={viewerRole} youtubeChannels={youtubeChannels} />
    </AuthGate>
  );
}
