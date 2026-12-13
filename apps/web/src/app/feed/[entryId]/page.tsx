import type { Metadata } from "next";

import { FeedClosedNotice } from "@/components/feed/feed-closed-notice";

export const metadata: Metadata = {
  title: "掲示板は終了しました",
  robots: { index: false, follow: false }
};

export default function FeedClosedPage() {
  return <FeedClosedNotice />;
}
