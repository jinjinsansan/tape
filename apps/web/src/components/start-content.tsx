import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import { ArrowRight, CalendarHeart, Clock, Heart, Lock, PlayCircle } from "lucide-react";
import { MedicalNote } from "@/components/medical-note";
import { LINE_NAME, LINE_URL, OPERATOR_NAME } from "@/lib/site-config";

const shippori = localFont({
  src: [{ path: "../fonts/shippori-mincho-700.woff2", weight: "700", style: "normal" }],
  variable: "--font-shippori",
  display: "swap"
});

const TITLE = "font-serif font-bold tracking-tight";

/**
 * YouTube・LINEから来た人向けの着地ページ。
 * データベースを読まない静的な作りにして、開いてすぐ表示されるようにしている。
 */
export function StartContent() {
  return (
    <div className={`${shippori.variable} bg-[#fffaf4] `}>
      {/* ===== ヒーロー ===== */}
      <section className="relative mx-auto max-w-xl overflow-hidden md:mt-6 md:rounded-[40px]">
        <div className="relative h-[84vh] min-h-[600px] max-h-[780px]">
          <Image
            src="/michelle-lp/portrait.png"
            alt="ミシェル"
            fill
            priority
            sizes="(max-width: 640px) 100vw, 576px"
            className="object-cover object-[50%_10%]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent from-45% via-[#4a2c1a]/70 via-70% to-[#3b2415]/95" />
          <div className="absolute inset-x-0 top-0 px-6 pt-7 text-center">
            <p className="inline-block rounded-full bg-white/75 px-4 py-1.5 text-xs font-bold text-[#8a5a3c] backdrop-blur">
              動画を見てくださって、ありがとうございます
            </p>
          </div>
          <div className="absolute inset-x-0 bottom-0 px-6 pb-8 text-center text-white">
            <h1 className={`${TITLE} text-[1.5rem] leading-[1.5] drop-shadow-[0_2px_12px_rgba(60,30,10,0.6)]`}>
              ひとりで抱えないで。
              <br />
              <span className="text-[#ffe3c7]">ミシェルに話してみませんか。</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/90">
              眠れない夜も、誰にも言えないことも。
              <br />
              LINEで、いつでも無料で聞きます。
            </p>
            <a
              href={LINE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#06C755] px-6 py-4 text-base font-bold text-white shadow-[0_12px_30px_rgba(6,199,85,0.45)] transition active:scale-[0.98]"
            >
              <LineIcon />
              LINEで無料相談をはじめる
            </a>
            <p className="mt-2 text-[11px] text-white/80">友だち追加するだけ・料金はかかりません</p>
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-xl space-y-12 px-5 pt-10">
        {/* ===== 安心の3点 ===== */}
        <section className="grid grid-cols-3 gap-3 text-center">
          {[
            { icon: Clock, title: "24時間", desc: "深夜でもすぐ返事" },
            { icon: Heart, title: "ずっと無料", desc: "LINEでの相談" },
            { icon: Lock, title: "ひみつ", desc: "誰にも知られない" }
          ].map((item) => (
            <div key={item.title} className="rounded-3xl bg-white px-2 py-4 shadow-[0_10px_26px_rgba(81,67,60,0.07)]">
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#fdeef1] text-[#d5798b]">
                <item.icon className="h-5 w-5" />
              </span>
              <p className="mt-2 text-sm font-bold text-[#51433c]">{item.title}</p>
              <p className="mt-0.5 text-[11px] leading-tight text-[#8b7a71]">{item.desc}</p>
            </div>
          ))}
        </section>

        {/* ===== 会話の例 ===== */}
        <section>
          <p className="text-center text-xs font-semibold tracking-[0.3em] text-[#c79a86]">こんなふうに話せます</p>
          <h2 className={`${TITLE} mt-2 text-center text-2xl text-[#51433c]`}>
            うまく言葉にできなくても、
            <br />
            大丈夫。
          </h2>
          <div className="mt-6 rounded-[32px] bg-gradient-to-b from-[#fdf1f4] to-[#fff7ef] p-5 shadow-[0_18px_38px_rgba(81,67,60,0.08)]">
            <div className="mb-4 flex items-center gap-3">
              <Image
                src="/michelle-lp/listening.png"
                alt=""
                width={96}
                height={96}
                sizes="48px"
                className="h-12 w-12 rounded-full border-2 border-white object-cover object-[50%_30%] shadow"
              />
              <div>
                <p className="text-sm font-bold text-[#51433c]">ミシェル</p>
                <p className="text-[11px] text-[#8b7a71]">テープ式心理学のAIカウンセラー</p>
              </div>
            </div>
            <div className="space-y-2.5">
              <Bubble side="user">なんか最近ずっと疲れてて…理由もわからないんだけど。</Bubble>
              <Bubble side="michelle">そっか、ずっと疲れてるんだね。どんな時に、特にしんどくなる？</Bubble>
              <Bubble side="user">誰かに頼まれると、断れなくて…</Bubble>
              <Bubble side="michelle">
                断れない…。それは「役に立たないと嫌われる」というテープが、心に貼られているのかもしれないね。
              </Bubble>
            </div>
            <p className="mt-4 text-center text-[11px] leading-relaxed text-[#8b7a71]">
              ミシェルはAIです。人ではありません。診断や治療を行うものではありません。
            </p>
          </div>
        </section>

        {/* ===== テープ式心理学とは ===== */}
        <section className="overflow-hidden rounded-[32px] bg-white shadow-[0_18px_38px_rgba(81,67,60,0.08)]">
          <div className="relative aspect-[16/9]">
            <Image
              src="/michelle-lp/tunnel.png"
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, 576px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#3b2415]/80 to-transparent" />
            <p className={`${TITLE} absolute inset-x-0 bottom-4 px-6 text-xl text-white`}>
              どんな苦しみにも、<span className="text-[#ffe3c7]">出口がある。</span>
            </p>
          </div>
          <div className="p-6">
            <h2 className="text-sm font-bold text-[#c79a86]">テープ式心理学とは</h2>
            <p className="mt-2 text-sm leading-loose text-[#5a4a42]">
              「どうせ私はダメ」「愛されるわけがない」。
              <br />
              心に貼りついた思い込みの言葉を、<strong className="text-[#d5798b]">「テープ」</strong>と呼びます。
              <br />
              テープに気づき、貼り替えていく。そのための考え方です。
            </p>
          </div>
        </section>

        {/* ===== ほかの入口 ===== */}
        <section>
          <h2 className={`${TITLE} text-center text-2xl text-[#51433c]`}>ほかの入口もあります</h2>
          <div className="mt-6 space-y-4">
            <Link
              href="/courses"
              className="flex items-center gap-4 rounded-[28px] bg-white p-5 shadow-[0_12px_30px_rgba(81,67,60,0.08)] transition active:scale-[0.99]"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ffe9d6] to-[#ffd7b8] text-[#b06a3b]">
                <PlayCircle className="h-7 w-7" />
              </span>
              <div className="flex-1">
                <p className="text-[11px] font-bold text-[#b06a3b]">無料</p>
                <h3 className="text-base font-bold text-[#51433c]">無料の動画で学ぶ</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-[#8b7a71]">心の仕組みを、自分のペースで。</p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-[#c9b6a8]" />
            </Link>

            <Link
              href="/counselor"
              className="flex items-center gap-4 rounded-[28px] bg-white p-5 shadow-[0_12px_30px_rgba(81,67,60,0.08)] transition active:scale-[0.99]"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fde3e8] to-[#f9cdd6] text-[#c9556a]">
                <CalendarHeart className="h-7 w-7" />
              </span>
              <div className="flex-1">
                <p className="text-[11px] font-bold text-[#c9556a]">単発60分 11,000円（税込）</p>
                <h3 className="text-base font-bold text-[#51433c]">人のカウンセラーと話す</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-[#8b7a71]">
                  オンラインでじっくり。予約には無料の会員登録が必要です。
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-[#c9b6a8]" />
            </Link>
          </div>
        </section>

        {/* ===== 最後のひと押し ===== */}
        <section className="rounded-[32px] bg-gradient-to-br from-[#fdf1f4] via-[#fff5ea] to-[#f4f1ff] px-6 py-9 text-center shadow-[0_18px_38px_rgba(81,67,60,0.06)]">
          <Image
            src="/michelle-lp/listening.png"
            alt=""
            width={160}
            height={160}
            sizes="80px"
            className="mx-auto h-20 w-20 rounded-full border-4 border-white object-cover object-[50%_30%] shadow-md"
          />
          <p className={`${TITLE} mt-4 text-xl leading-relaxed text-[#51433c]`}>
            どんな時でも、あなたの話を
            <br />
            聞くために、ここにいるよ。
          </p>
          <a
            href={LINE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#06C755] px-6 py-4 text-base font-bold text-white shadow-[0_12px_30px_rgba(6,199,85,0.3)] transition active:scale-[0.98]"
          >
            <LineIcon />
            ミシェルに無料で話してみる
          </a>
          <p className="mt-2 text-[11px] text-[#8b7a71]">LINE「{LINE_NAME}」が開きます</p>
        </section>

        <MedicalNote variant="general" showContacts className="border-[#f0e4d8] bg-white/70 text-xs" />

        <p className="text-center text-xs text-[#8b7a71]">
          感情日記などのアプリ機能を使う方は
          <Link href="/login" className="ml-1 font-bold text-[#51433c] underline">
            ログイン・新規登録
          </Link>
        </p>
      </main>

      <footer className="mt-10 border-t border-[#f0e4d8] px-4 py-8 text-center text-xs text-[#8b7a71]">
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

function Bubble({ side, children }: { side: "user" | "michelle"; children: React.ReactNode }) {
  return side === "user" ? (
    <div className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm bg-[#8de28a] px-4 py-2.5 text-sm leading-relaxed text-[#2c3b2a]">
      {children}
    </div>
  ) : (
    <div className="max-w-[86%] rounded-2xl rounded-tl-sm bg-white px-4 py-2.5 text-sm leading-relaxed text-[#51433c] shadow-sm">
      {children}
    </div>
  );
}

function LineIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
    </svg>
  );
}
