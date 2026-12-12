import type { Metadata } from "next";
import { StartContent } from "@/components/start-content";

// データベースを読まない静的ページ（開いてすぐ表示される）
export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "はじめての方へ | テープ式心理学・かんじょうにっき",
  description:
    "テープ式心理学の動画を見てくださった方へ。ミシェル（AI）へのLINE無料相談、無料の動画講座、人のカウンセラーへの相談の3つの入口をご案内します。"
};

export default function StartPage() {
  return <StartContent />;
}
