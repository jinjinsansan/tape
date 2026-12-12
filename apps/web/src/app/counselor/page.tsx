import { CounselorsListClient } from "./counselors-list-client";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default function CounselorsPage() {
  return (
    <div className="bg-gradient-to-b from-[#fff8f2] via-[#f8f3ff] to-[#fef8f3]">
      <main className="min-h-screen px-4 py-12 md:px-8">
        <div className="mx-auto max-w-5xl space-y-8">
          <header className="space-y-4 text-center">
            <Link href="/" className="inline-block">
              <Button
                variant="ghost"
                size="sm"
                className="mb-2 rounded-full border border-[#f0e4d8] bg-white/80 text-[#51433c] hover:bg-white"
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                ホームに戻る
              </Button>
            </Link>
            <p className="text-xs font-semibold tracking-[0.4em] text-[#92b4d6]">RESERVATION</p>
            <h1 className="text-3xl font-bold text-[#51433c]">カウンセリング予約</h1>
            <p className="text-sm text-[#8b7a71]">
              あなたの心に寄り添う専門家を選んでください。<br className="hidden sm:inline" />
              TapeチャットやLINE・SNSで気軽に連絡できます。
            </p>
          </header>

          <section className="space-y-6">
            <CounselorsListClient />
            <p className="text-center text-xs text-[#8b7a71]">
              料金・お支払い・キャンセルについては
              <Link href="/legal/tokushoho" className="underline">特定商取引法に基づく表示</Link>
              をご覧ください。
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
