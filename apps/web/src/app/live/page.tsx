import Link from "next/link";
import { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { PlayCircle, MessageCircle } from "lucide-react";
import { LINE_NAME, LINE_URL } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "過去の配信を見る | かんじょうにっき",
  description: "テープ式心理学のライブ勉強会は終了しました。これまでの配信の録画は、YouTubeでいつでも無料で見られます。"
};

const ARCHIVE_URL = "https://www.youtube.com/@namisapo/streams";

export default function LivePage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 md:py-16">
      <section className="space-y-6 rounded-[32px] border border-[#f0e4d8] bg-gradient-to-br from-[#fffdf9] via-[#fff5ea] to-[#ffe6d4] p-8 text-center shadow-[0_25px_60px_rgba(81,67,60,0.08)]">
        <p className="text-sm font-semibold text-[#b06a3b]">ライブ勉強会は終了しました</p>
        <h1 className="text-3xl font-semibold text-[#4b362c] md:text-4xl">過去の配信を見る</h1>
        <p className="text-base text-[#7c665b]">
          テープ式心理学を実例で学べる勉強会の録画を、YouTubeでいつでも無料で見られます。
        </p>
        <div className="flex justify-center">
          <Link
            href={ARCHIVE_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#e53564] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#e53564]/40 transition hover:-translate-y-0.5"
          >
            <PlayCircle className="h-4 w-4" /> YouTubeで過去の配信を見る
          </Link>
        </div>
      </section>

      <div className="mt-10 space-y-8">
        <Card className="border-[#f0e4d8] bg-white/90">
          <CardContent className="space-y-4 p-6">
            <h2 className="text-xl font-semibold text-[#4b362c]">勉強会の内容</h2>
            <p className="text-sm text-[#7c665b]">
              テープ式心理学は一般的な心理学・精神医学とは異なる独自の理論です。はじめての方でも要点がつかめるよう、ケーススタディやセルフケアのコツをわかりやすく解説しています。
            </p>
            <p className="text-xs text-[#7c665b]">
              ※ 医師の治療に代わるものではありません。通院や服薬をしている方は、自分の判断でやめたり減らしたりせず、必ず主治医と相談してください。
            </p>
          </CardContent>
        </Card>

        <Card className="border-[#f0e4d8] bg-[#f8fff4]">
          <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <h3 className="text-lg font-semibold text-[#2a7f3d]">気になることは、ミシェルに無料で相談</h3>
              <p className="text-sm text-[#4b6b55]">
                LINEの「{LINE_NAME}」で、AIのミシェルにいつでも無料で相談できます。
              </p>
            </div>
            <Link
              href={LINE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#06C755] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#06C755]/30"
            >
              <MessageCircle className="h-4 w-4" /> LINEで友だち追加
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
