import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, PenLine } from "lucide-react";
import { MedicalNote } from "@/components/medical-note";
import { COURSE_LEAD, COURSE_TITLE, LESSONS } from "@/content/tape-basics";
import { shippori } from "@/lib/fonts";
import { LINE_URL } from "@/lib/site-config";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: `${COURSE_TITLE}（無料） | かんじょうにっき`,
  description: COURSE_LEAD
};

export default function LearnIndexPage() {
  const total = LESSONS.reduce((sum, l) => sum + l.minutes, 0);
  return (
    <div className={`${shippori.variable} bg-[#fffaf4]`}>
      <section className="relative mx-auto max-w-xl overflow-hidden md:mt-6 md:rounded-[40px]">
        <div className="relative aspect-[16/11]">
          <Image
            src="/michelle-lp/listening.png"
            alt=""
            fill
            priority
            sizes="(max-width: 640px) 100vw, 576px"
            className="object-cover object-[50%_25%]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent from-30% to-[#3b2415]/95" />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-6 text-white">
            <p className="inline-block rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold text-[#8a5a3c]">
              無料・登録なし・全{LESSONS.length}回（約{total}分）
            </p>
            <h1 className="mt-3 font-serif text-[1.35rem] font-bold leading-snug">{COURSE_TITLE}</h1>
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-xl space-y-8 px-5 pb-12 pt-8">
        <p className="text-sm leading-loose text-[#5a4a42]">{COURSE_LEAD}</p>

        <ol className="space-y-3">
          {LESSONS.map((lesson) => (
            <li key={lesson.slug}>
              <Link
                href={`/learn/${lesson.slug}`}
                className="flex items-center gap-4 rounded-[24px] bg-white p-4 shadow-[0_10px_26px_rgba(81,67,60,0.07)] transition active:scale-[0.99]"
              >
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                    lesson.kind === "ワーク" ? "bg-[#fdeef1] text-[#d5798b]" : "bg-[#fff0e7] text-[#b06a3b]"
                  }`}
                >
                  {lesson.kind === "ワーク" ? <PenLine className="h-5 w-5" /> : <BookOpen className="h-5 w-5" />}
                </span>
                <div className="flex-1">
                  <p className="text-[11px] font-bold text-[#c79a86]">
                    第{lesson.no}回・{lesson.kind}・約{lesson.minutes}分
                  </p>
                  <h2 className="text-base font-bold leading-snug text-[#51433c]">{lesson.title}</h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#8b7a71]">{lesson.lead}</p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-[#c9b6a8]" />
              </Link>
            </li>
          ))}
        </ol>

        <Link
          href={`/learn/${LESSONS[0].slug}`}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#d5798b] px-6 py-4 text-base font-bold text-white shadow-[0_12px_30px_rgba(213,121,139,0.35)]"
        >
          第1回から読む <ArrowRight className="h-5 w-5" />
        </Link>

        <section className="rounded-[28px] bg-gradient-to-br from-[#fdf1f4] via-[#fff5ea] to-[#f4f1ff] p-6 text-center">
          <p className="text-sm leading-relaxed text-[#5a4a42]">
            読んでいて気になったことは、
            <br />
            ミシェル（AI）にLINEで無料で聞けます。
          </p>
          <a
            href={LINE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center justify-center rounded-full bg-[#06C755] px-6 py-3 text-sm font-bold text-white"
          >
            LINEでミシェルに聞く
          </a>
        </section>

        <MedicalNote variant="course" showContacts className="border-[#f0e4d8] bg-white/70 text-xs" />

        <p className="text-center text-xs text-[#8b7a71]">
          <Link href="/courses" className="underline">有料の動画コースを見る</Link>
          {" ・ "}
          <Link href="/start" className="underline">はじめての方へ</Link>
        </p>
      </main>
    </div>
  );
}
