import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, PenLine } from "lucide-react";
import { MedicalNote } from "@/components/medical-note";
import { COURSE_TITLE, LESSONS, getLesson, type Block } from "@/content/tape-basics";
import { shippori } from "@/lib/fonts";
import { LINE_URL } from "@/lib/site-config";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LESSONS.map((l) => ({ slug: l.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const lesson = getLesson(params.slug);
  if (!lesson) return {};
  return { title: `${lesson.title} | ${COURSE_TITLE}`, description: lesson.lead };
}

export default function LessonPage({ params }: { params: { slug: string } }) {
  const lesson = getLesson(params.slug);
  if (!lesson) notFound();
  const prev = LESSONS.find((l) => l.no === lesson.no - 1);
  const next = LESSONS.find((l) => l.no === lesson.no + 1);

  return (
    <div className={`${shippori.variable} bg-[#fffaf4]`}>
      <main className="mx-auto w-full max-w-xl px-5 pb-12 pt-6">
        <Link href="/learn" className="inline-flex items-center gap-1 text-xs font-bold text-[#8b7a71]">
          <ArrowLeft className="h-3.5 w-3.5" /> {COURSE_TITLE}
        </Link>

        {/* 進み具合 */}
        <div className="mt-4 flex gap-1.5" aria-label={`全${LESSONS.length}回中 第${lesson.no}回`}>
          {LESSONS.map((l) => (
            <span
              key={l.slug}
              className={`h-1.5 flex-1 rounded-full ${l.no <= lesson.no ? "bg-[#d5798b]" : "bg-[#f0e4d8]"}`}
            />
          ))}
        </div>

        <header className="mt-6">
          <p className="text-xs font-bold text-[#c79a86]">
            第{lesson.no}回・{lesson.kind}・約{lesson.minutes}分
          </p>
          <h1 className="mt-1 font-serif text-[1.7rem] font-bold leading-snug text-[#51433c]">{lesson.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#8b7a71]">{lesson.lead}</p>
          {lesson.youtubeId && (
            <div className="mt-5 overflow-hidden rounded-2xl border border-[#f0e4d8] bg-black shadow-sm">
              <div className="relative aspect-video w-full">
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${lesson.youtubeId}?rel=0`}
                  title={`${lesson.title}（動画）`}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </div>
          )}
        </header>

        <article className="mt-8 space-y-9">
          {lesson.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="border-l-4 border-[#d5798b] pl-3 text-lg font-bold leading-snug text-[#51433c]">
                {section.heading}
              </h2>
              <div className="mt-4 space-y-4">
                {section.blocks.map((block, i) => (
                  <BlockView key={i} block={block} />
                ))}
              </div>
            </section>
          ))}
        </article>

        {lesson.work && (
          <section className="mt-10 rounded-[28px] border-2 border-[#f3c9d2] bg-[#fff7f9] p-6">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[#d5798b] px-3 py-1 text-[11px] font-bold text-white">
              <PenLine className="h-3.5 w-3.5" /> やってみよう
            </p>
            <h2 className="mt-3 text-lg font-bold text-[#51433c]">{lesson.work.title}</h2>
            <ol className="mt-4 space-y-3">
              {lesson.work.steps.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-[#5a4a42]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-[#d5798b] shadow-sm">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            {lesson.work.note && (
              <p className="mt-4 text-xs leading-relaxed text-[#8b7a71]">{lesson.work.note}</p>
            )}
          </section>
        )}

        <section className="mt-10 rounded-[28px] bg-white p-6 shadow-[0_10px_26px_rgba(81,67,60,0.07)]">
          <h2 className="text-sm font-bold text-[#c79a86]">この回のまとめ</h2>
          <ul className="mt-3 space-y-2">
            {lesson.points.map((point) => (
              <li key={point} className="flex gap-2 text-sm leading-relaxed text-[#51433c]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#d5798b]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        <nav className="mt-8 space-y-3">
          {next ? (
            <Link
              href={`/learn/${next.slug}`}
              className="flex items-center justify-between gap-3 rounded-[24px] bg-[#d5798b] px-6 py-4 text-white shadow-[0_12px_30px_rgba(213,121,139,0.35)]"
            >
              <span>
                <span className="block text-[11px] font-bold opacity-90">次へ・第{next.no}回</span>
                <span className="block text-base font-bold leading-snug">{next.title}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0" />
            </Link>
          ) : (
            <div className="rounded-[28px] bg-gradient-to-br from-[#fdf1f4] via-[#fff5ea] to-[#f4f1ff] p-6 text-center">
              <p className="font-serif text-lg font-bold leading-relaxed text-[#51433c]">
                最後まで読んでくださって、
                <br />
                ありがとうございます。
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#8b7a71]">
                ここからは、誰かと一緒に進めるのがおすすめです。
              </p>
              <a
                href={LINE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex w-full items-center justify-center rounded-full bg-[#06C755] px-6 py-4 text-base font-bold text-white shadow-[0_12px_30px_rgba(6,199,85,0.3)]"
              >
                ミシェル（AI）にLINEで無料相談
              </a>
              <Link
                href="/counselor"
                className="mt-3 flex w-full items-center justify-center rounded-full border border-[#e5cfd5] bg-white px-6 py-3.5 text-sm font-bold text-[#51433c]"
              >
                人のカウンセラーと話す（60分 11,000円）
              </Link>
            </div>
          )}
          {prev && (
            <Link href={`/learn/${prev.slug}`} className="flex items-center gap-1 px-2 text-xs font-bold text-[#8b7a71]">
              <ArrowLeft className="h-3.5 w-3.5" /> 前へ・第{prev.no}回 {prev.title}
            </Link>
          )}
        </nav>

        {next && (
          <p className="mt-8 text-center text-xs text-[#8b7a71]">
            気になったことは
            <a href={LINE_URL} target="_blank" rel="noopener noreferrer" className="mx-1 font-bold text-[#06a648] underline">
              ミシェル（AI）にLINEで無料で聞けます
            </a>
          </p>
        )}

        <MedicalNote variant="course" className="mt-8 border-[#f0e4d8] bg-white/70 text-xs" />
      </main>
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return <p className="text-[15px] leading-loose text-[#5a4a42]">{block.text}</p>;
    case "list":
      return (
        <ul className="space-y-2">
          {block.items.map((item) => (
            <li key={item} className="flex gap-2 text-[15px] leading-relaxed text-[#5a4a42]">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d5798b]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className="space-y-2">
          {block.items.map((item, i) => (
            <li key={item}>
              <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[15px] font-bold text-[#51433c] shadow-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#fdeef1] text-sm text-[#d5798b]">
                  {i + 1}
                </span>
                {item}
              </div>
              {i < block.items.length - 1 && <div className="ml-[1.9rem] h-3 w-0.5 bg-[#f0d5db]" />}
            </li>
          ))}
        </ol>
      );
    case "table":
      return (
        <div className="overflow-hidden rounded-2xl border border-[#f0e4d8] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#fff0e7] text-xs text-[#8a5a3c]">
              <tr>
                {block.head.map((h) => (
                  <th key={h} className="px-3 py-2.5 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5ece3]">
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} className={`px-3 py-2.5 align-top leading-relaxed text-[#5a4a42] ${j === 0 ? "font-bold text-[#51433c]" : ""}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "example":
      return (
        <div className="rounded-2xl bg-[#fff5ea] p-4">
          <p className="text-xs font-bold text-[#b06a3b]">{block.title}</p>
          <ul className="mt-2 space-y-1.5">
            {block.lines.map((line) => (
              <li key={line} className="text-sm leading-relaxed text-[#5a4a42]">{line}</li>
            ))}
          </ul>
        </div>
      );
    case "cta":
      return (
        <div>
          <Link
            href={block.href}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#d5798b] px-6 py-4 text-base font-bold text-white shadow-[0_12px_30px_rgba(213,121,139,0.35)]"
          >
            {block.label} <ArrowRight className="h-5 w-5" />
          </Link>
          {block.note && <p className="mt-3 text-center text-xs leading-relaxed text-[#8b7a71]">{block.note}</p>}
        </div>
      );
    case "quote":
      return (
        <blockquote className="rounded-2xl border-l-4 border-[#e9c9a8] bg-white px-4 py-3 font-serif text-[15px] leading-loose text-[#51433c]">
          {block.text}
        </blockquote>
      );
  }
}
