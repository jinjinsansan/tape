import Link from "next/link";
import { ArrowRight, CalendarHeart, MessageCircle, PlayCircle } from "lucide-react";
import { MedicalNote } from "@/components/medical-note";
import { LINE_NAME, LINE_URL, OPERATOR_NAME } from "@/lib/site-config";

/**
 * YouTube・LINEから来た人向けの着地ページ。
 * データベースを読まない静的な作りにして、開いてすぐ表示されるようにしている。
 */
export function StartContent() {
  return (
    <div className="bg-gradient-to-b from-[#fffaf4] via-[#f9f3ff] to-[#f2fbff]">
      <main className="mx-auto w-full max-w-xl space-y-8 px-4 pb-12 pt-8">
        <header className="space-y-3 text-center">
          <p className="text-xs font-semibold tracking-[0.3em] text-[#b29f95]">テープ式心理学</p>
          <h1 className="font-serif text-2xl font-bold leading-snug text-[#51433c] md:text-3xl">
            動画を見てくださって、
            <br />
            ありがとうございます。
          </h1>
          <p className="text-sm leading-relaxed text-[#8b7a71]">
            ここは、テープ式心理学を学び、相談できる場所です。
            <br />
            あなたに合う入口を、ひとつ選んでください。
          </p>
        </header>

        <section className="rounded-3xl border border-[#f0e4d8] bg-white/90 p-5 text-sm leading-relaxed text-[#5a4a42]">
          <h2 className="mb-2 text-base font-bold text-[#51433c]">テープ式心理学とは</h2>
          <p>
            「どうせ私はダメ」のような、心に貼りついた思い込みの言葉を「テープ」と呼びます。
            テープが苦しい感情を自動で呼び起こします。
            そのテープに気づき、貼り替えていくための考え方です。
          </p>
        </section>

        <section className="space-y-4" aria-label="3つの入口">
          <a
            href={LINE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-3xl border-2 border-[#06C755] bg-white p-5 shadow-[0_12px_30px_rgba(6,199,85,0.12)] transition active:scale-[0.99]"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#06C755] text-white">
                <MessageCircle className="h-6 w-6" />
              </span>
              <div className="flex-1">
                <p className="text-xs font-bold text-[#06a648]">① 無料・24時間</p>
                <h3 className="mt-0.5 text-lg font-bold text-[#51433c]">ミシェルにLINEで無料相談</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#8b7a71]">
                  「{LINE_NAME}」を友だち追加すると、すぐに話せます。
                  ミシェルはAIです。人ではありません。
                </p>
                <p className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#06a648]">
                  LINEで友だち追加 <ArrowRight className="h-4 w-4" />
                </p>
              </div>
            </div>
          </a>

          <Link
            href="/courses"
            className="block rounded-3xl border border-[#f0e4d8] bg-white p-5 shadow-[0_12px_30px_rgba(81,67,60,0.08)] transition active:scale-[0.99]"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fff0e7] text-[#b06a3b]">
                <PlayCircle className="h-6 w-6" />
              </span>
              <div className="flex-1">
                <p className="text-xs font-bold text-[#b06a3b]">② 無料</p>
                <h3 className="mt-0.5 text-lg font-bold text-[#51433c]">無料の動画で学ぶ</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#8b7a71]">
                  心の仕組みを、自分のペースで順番に学べる無料の動画講座です。
                </p>
                <p className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#b06a3b]">
                  動画コースを見る <ArrowRight className="h-4 w-4" />
                </p>
              </div>
            </div>
          </Link>

          <Link
            href="/counselor"
            className="block rounded-3xl border border-[#f0e4d8] bg-white p-5 shadow-[0_12px_30px_rgba(81,67,60,0.08)] transition active:scale-[0.99]"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fdeef1] text-[#ca5a58]">
                <CalendarHeart className="h-6 w-6" />
              </span>
              <div className="flex-1">
                <p className="text-xs font-bold text-[#ca5a58]">③ 単発60分 11,000円（税込）</p>
                <h3 className="mt-0.5 text-lg font-bold text-[#51433c]">人のカウンセラーと話す</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#8b7a71]">
                  テープ式心理学のカウンセラーに、オンラインで相談できます。予約には無料の会員登録が必要です。
                </p>
                <p className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#ca5a58]">
                  受付中のカウンセラーを見る <ArrowRight className="h-4 w-4" />
                </p>
              </div>
            </div>
          </Link>
        </section>

        <MedicalNote variant="general" showContacts />

        <section className="rounded-3xl border border-[#f0e4d8] bg-white/80 p-5 text-center text-sm text-[#8b7a71]">
          <p>感情日記などのアプリ機能は、無料の会員登録で使えます。</p>
          <Link
            href="/login"
            className="mt-3 inline-flex items-center justify-center rounded-full border border-[#d9c8bb] bg-white px-6 py-2.5 text-sm font-bold text-[#51433c]"
          >
            ログイン・新規登録
          </Link>
        </section>
      </main>

      <footer className="border-t border-[#f0e4d8] px-4 py-8 text-center text-xs text-[#8b7a71]">
        <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          <Link href="/legal/tokushoho" className="underline">特定商取引法に基づく表示</Link>
          <Link href="/terms" className="underline">利用規約</Link>
          <Link href="/privacy" className="underline">プライバシーポリシー</Link>
        </nav>
        <p className="mt-3">運営：{OPERATOR_NAME}</p>
      </footer>
    </div>
  );
}
