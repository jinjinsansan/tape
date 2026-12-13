"use client";

import Link from "next/link";
import { SITE_NAME_EN, SITE_NAME_JP, SITE_TITLE_FONT_CLASS } from "@/lib/branding";
import { cn } from "@/lib/utils";

const footerLinks = [
  { label: "利用規約", href: "/terms" },
  { label: "プライバシーポリシー", href: "/privacy" },
  { label: "特定商取引法に基づく表示", href: "/legal/tokushoho" }
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[#f0e4d8] bg-gradient-to-br from-[#fff8f0] via-[#f8f3ff] to-[#fff8f2]">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 text-[#51433c] md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.4em] text-[#a4938a]">{SITE_NAME_EN}</p>
          <p className={cn("mt-2 text-lg text-[#51433c]", SITE_TITLE_FONT_CLASS)}>{SITE_NAME_JP}</p>
          <p className="mt-1 text-xs text-[#a4938a]">心に寄り添うケアをすべての人へ。</p>
        </div>

        <div className="flex flex-1 flex-col gap-6 text-sm md:flex-row md:items-center md:justify-end">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {footerLinks.map((item) => (
              <Link key={item.href} href={item.href} className="text-[#5a4a42] hover:text-[#d59da9]">
                {item.label}
              </Link>
            ))}
          </div>

        </div>
      </div>
      <p className="pb-6 text-center text-[11px] text-[#a4938a]">
        運営：NAMIDAサポート協会　© {new Date().getFullYear()}
      </p>
    </footer>
  );
}
