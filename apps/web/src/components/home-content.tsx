"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ComponentType, type SVGProps } from "react";
import { createSupabaseBrowserClient } from "@tape/supabase";
import {
  BookHeart,
  CalendarHeart,
  FileText,
  LineChart,
  LogOut,
  MessageCircle,
  PlayCircle,
  Radio,
  Settings,
  Sparkles,
  UserCircle,
  Users,
  Youtube,
  ArrowRight,
  Play
} from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { COURSE_TITLE, LESSONS, type Lesson } from "@/content/tape-basics";
import { SITE_NAME_EN, SITE_NAME_JP, SITE_TITLE_FONT_CLASS } from "@/lib/branding";
import type { NamisapoNewsItem } from "@/lib/namisapo";
import type { YouTubeChannelFeed } from "@/lib/youtube-channels";
import { LINE_URL } from "@/lib/site-config";
import { cn } from "@/lib/utils";

type ShortcutCategory = "primary" | "admin";
type PrivilegedRole = "admin" | "counselor";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

type AppShortcut = {
  title: string;
  subtitle: string;
  href: string;
  icon: IconComponent;
  bubbleClass: string;
  category: ShortcutCategory;
  isExternal?: boolean;
  badge?: string;
  requiresRole?: PrivilegedRole[];
  actionType?: "signout";
};

type HomeContentProps = {
  newsItems: NamisapoNewsItem[];
  viewerRole: string | null;
  youtubeChannels?: YouTubeChannelFeed[];
};

const APP_SHORTCUTS: AppShortcut[] = [
  {
    title: "感情日記",
    subtitle: "今の気持ちを3分で整理",
    href: "/diary",
    icon: BookHeart,
    bubbleClass: "bg-[#fdeef1] text-[#e53564]",
    category: "primary"
  },
  // 日記補助AI — OpenAI停止中のため非表示
  // {
  //   title: "日記補助AI",
  //   subtitle: "ミシェルが下書きを提案",
  //   href: "/diary/assistant",
  //   icon: Sparkles,
  //   bubbleClass: "bg-[#fff4f8] text-[#d9488b]",
  //   category: "primary"
  // },
  {
    title: "自己肯定感テスト",
    subtitle: "テープ式スコア診断",
    href: "/self-esteem",
    icon: Sparkles,
    bubbleClass: "bg-[#eef7ff] text-[#5271ff]",
    category: "primary"
  },
  {
    title: "無価値感グラフ",
    subtitle: "スコアの変化を見る",
    href: "/diary/worthlessness",
    icon: LineChart,
    bubbleClass: "bg-[#f4f1ff] text-[#7b4ae2]",
    category: "primary"
  },
  {
    title: "動画コース",
    subtitle: "テープ式心理学を学ぶ",
    href: "/courses",
    icon: PlayCircle,
    bubbleClass: "bg-[#fff0e7] text-[#b06a3b]",
    category: "primary"
  },
  {
    title: "カウンセリング予約",
    subtitle: "専門家と話す",
    href: "/counselor",
    icon: CalendarHeart,
    bubbleClass: "bg-[#f8f1e8] text-[#ca5a58]",
    category: "primary"
  },
  {
    title: "過去の配信",
    subtitle: "勉強会の録画を見る",
    href: "/live",
    icon: Radio,
    bubbleClass: "bg-[#ffe7f1] text-[#d72670]",
    category: "primary"
  },
  {
    title: "マイページ",
    subtitle: "プロフィール・通知設定",
    href: "/mypage",
    icon: UserCircle,
    bubbleClass: "bg-[#eef3ff] text-[#3f5fb0]",
    category: "primary"
  },
  {
    title: "ミシェルのLINE",
    subtitle: "無料相談・お問い合わせ",
    href: LINE_URL,
    icon: MessageCircle,
    bubbleClass: "bg-[#e6faec] text-[#15b159]",
    category: "primary",
    isExternal: true
  },
  {
    title: "note",
    subtitle: "テープ式心理学の記事",
    href: "https://note.com/namisapo",
    icon: FileText,
    bubbleClass: "bg-[#f3eefc] text-[#6b3fbf]",
    category: "primary",
    isExternal: true
  },
  {
    title: "管理者パネル",
    subtitle: "管理者＆カウンセラー専用",
    href: "/admin",
    icon: Settings,
    bubbleClass: "bg-[#f2efff] text-[#6557d2]",
    category: "admin",
    badge: "ADMIN",
    requiresRole: ["admin", "counselor"]
  }
];

const SHORTCUT_SECTIONS: { id: ShortcutCategory; title: string }[] = [
  {
    id: "primary",
    title: "メニュー"
  },
  {
    id: "admin",
    title: "管理メニュー"
  }
];

const normalizePrivilegedRole = (role: string | null): PrivilegedRole | null => {
  if (role === "admin" || role === "counselor") {
    return role;
  }
  return null;
};

const canAccessShortcut = (shortcut: AppShortcut, role: PrivilegedRole | null) => {
  if (!shortcut.requiresRole) return true;
  if (!role) return false;
  return shortcut.requiresRole.includes(role);
};

export function HomeContent({ newsItems, viewerRole, youtubeChannels = [] }: HomeContentProps) {
  const privilegedRole = normalizePrivilegedRole(viewerRole);

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-[#fffaf4] via-[#f9f4ff] to-[#f2fbff]">
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-4 pb-12 pt-6 text-center md:px-8">
        <header className="space-y-4">
          <p className="font-sans text-sm font-medium tracking-[0.4em] text-[#b29f95]">{SITE_NAME_EN}</p>
          <h1 className={cn("text-4xl md:text-5xl text-[#51433c]", SITE_TITLE_FONT_CLASS)}>{SITE_NAME_JP}</h1>
        </header>

        <FreeCourseSection />

        <div className="space-y-8 text-left">
          {SHORTCUT_SECTIONS.map((section) => {
            const shortcuts = APP_SHORTCUTS.filter(
              (shortcut) => shortcut.category === section.id && canAccessShortcut(shortcut, privilegedRole)
            );

            if (shortcuts.length === 0) {
              return null;
            }

            return (
              <section key={section.id} className="space-y-3">
                <div className="flex items-center gap-3">
                  <h2 className="shrink-0 text-sm font-semibold tracking-[0.15em] text-[#8b7a71]">{section.title}</h2>
                  <span className="h-px flex-1 bg-[#f0e4d8]" aria-hidden="true" />
                </div>
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                  {shortcuts.map((shortcut) => (
                    <AppTile key={shortcut.title} {...shortcut} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {youtubeChannels.length > 0 && (
          <section className="space-y-4 text-left">
            <div className="flex items-center gap-3">
              <h2 className="shrink-0 text-sm font-semibold tracking-[0.15em] text-[#8b7a71]">YouTube</h2>
              <span className="h-px flex-1 bg-[#f0e4d8]" aria-hidden="true" />
            </div>
            <div className="space-y-4">
              {youtubeChannels.map((channel) => (
                <YouTubeChannelBlock key={channel.key} channel={channel} />
              ))}
            </div>
          </section>
        )}

        <div className="space-y-6">
          {newsItems && newsItems.length > 0 && (
          <section className="rounded-4xl border border-[#f0e4d8] bg-white/90 p-6 text-left shadow-[0_18px_38px_rgba(81,67,60,0.04)]">
            <header className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.4em] text-[#b29f95]">協会ニュース</p>
              <h2 className={cn("text-2xl text-[#51433c]", SITE_TITLE_FONT_CLASS)}>最近の協会活動実績</h2>
            </header>
            <div className="mt-4 divide-y divide-[#f0e4d8]">
              {newsItems?.map((item) => (
                <a
                  key={item.url}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col gap-2 py-4 transition hover:text-[#b06a3b]"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#8b7a71]">
                    <span>{item.dateText || formatDate(item.isoDate)}</span>
                    {item.category && (
                      <span className="rounded-full border border-[#ffe3c7] px-3 py-0.5 text-[11px] text-[#b06a3b]">
                        {item.category}
                      </span>
                    )}
                  </div>
                  <p className="text-base font-medium text-[#51433c]">{item.title}</p>
                </a>
              ))}
            </div>
          </section>
          )}

        </div>
        <div className="pt-2">
          <LogoutButton />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

type AppTileProps = AppShortcut;

const AppTile = ({ title, subtitle, icon: Icon, bubbleClass, href, isExternal, badge, actionType }: AppTileProps) => {
  const router = useRouter();
  const [actionPending, setActionPending] = useState(false);
  const wrapperClass =
    "group block h-full rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f4d8c4] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent";
  const subtitleText = actionType === "signout" && actionPending ? "ログアウト中..." : subtitle;

  const content = (
    <div className={cn(
      "relative flex h-full flex-col items-center gap-2 rounded-2xl border border-[#f0e4d8] bg-white/95 px-2 py-3 text-center shadow-[0_8px_20px_rgba(81,67,60,0.06)] transition-all sm:gap-3 sm:rounded-3xl sm:p-5",
      actionType !== "signout" && "group-hover:-translate-y-1 group-hover:shadow-[0_20px_40px_rgba(81,67,60,0.15)]"
    )}>
      {badge && (
        <span className="absolute right-2 top-2 rounded-full bg-[#fef3c7] px-2 py-0.5 text-[10px] font-semibold text-[#a05824]">
          {badge}
        </span>
      )}
      <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl sm:h-16 sm:w-16", bubbleClass)}>
        <Icon className="h-6 w-6 sm:h-7 sm:w-7" />
      </div>
      <div className="space-y-0.5 sm:space-y-1">
        <p className="text-[13px] font-semibold leading-snug text-[#513c32] sm:text-sm">{title}</p>
        <p className="text-[11px] leading-snug text-[#8b7a71] sm:text-xs">{subtitleText}</p>
      </div>
    </div>
  );

  if (actionType === "signout") {
    const handleSignOut = async () => {
      if (actionPending) return;
      setActionPending(true);
      try {
        const supabase = createSupabaseBrowserClient();
        await supabase.auth.signOut();
        router.refresh();
      } finally {
        setActionPending(false);
      }
    };

    return (
      <button
        type="button"
        onClick={handleSignOut}
        className={cn(wrapperClass, actionPending && "cursor-not-allowed opacity-80")}
        disabled={actionPending}
      >
        {content}
      </button>
    );
  }

  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={wrapperClass}>
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={wrapperClass}>
      {content}
    </Link>
  );
};

// 講座の回ごとのカード絵。YouTube の自動サムネイルは使わず、サイトの色合いで描く。
const LESSON_TINTS = [
  "from-[#fde4ea] via-[#fff1ee] to-[#fff6e6]",
  "from-[#fff0e0] via-[#fff6ee] to-[#fde9ef]",
  "from-[#f3ecff] via-[#fdf1f6] to-[#fff3e8]"
];

const LessonArt = ({ lesson, large }: { lesson: Lesson; large?: boolean }) => (
  <div
    className={cn(
      "relative flex items-center justify-center overflow-hidden bg-gradient-to-br",
      LESSON_TINTS[(lesson.no - 1) % LESSON_TINTS.length],
      large ? "aspect-[2/1] rounded-2xl sm:aspect-[16/9]" : "aspect-[4/3] rounded-xl"
    )}
  >
    <span
      aria-hidden="true"
      className={cn("absolute rounded-full bg-white/50", large ? "-right-8 -top-10 h-36 w-36" : "-right-5 -top-6 h-16 w-16")}
    />
    <span
      aria-hidden="true"
      className={cn("absolute rounded-full bg-white/40", large ? "-bottom-12 -left-8 h-32 w-32" : "-bottom-6 -left-4 h-14 w-14")}
    />
    <p className={cn("relative flex items-baseline font-bold text-[#c9677b]", SITE_TITLE_FONT_CLASS)}>
      <span className={large ? "text-lg" : "text-[11px]"}>第</span>
      <span className={cn("leading-none", large ? "mx-1.5 text-7xl" : "mx-0.5 text-4xl")}>{lesson.no}</span>
      <span className={large ? "text-lg" : "text-[11px]"}>回</span>
    </p>
    <span
      className={cn(
        "absolute flex items-center justify-center rounded-full bg-white/90 text-[#d5798b] shadow-[0_4px_10px_rgba(213,121,139,0.2)]",
        large ? "bottom-3 right-3 h-9 w-9" : "bottom-1.5 right-1.5 h-5 w-5"
      )}
    >
      <Play className={cn("translate-x-[0.5px] fill-current", large ? "h-4 w-4" : "h-2.5 w-2.5")} />
    </span>
  </div>
);

// ミシェルのLINEなどから来た人が、最初に見る無料動画（第1回）をすぐ見つけられるようにする欄
const FreeCourseSection = () => {
  const [first, ...rest] = LESSONS;
  if (!first) return null;

  return (
    <section className="space-y-3 text-left">
      <div className="flex items-center gap-3">
        <h2 className="shrink-0 text-sm font-semibold tracking-[0.15em] text-[#8b7a71]">はじめての方へ</h2>
        <span className="h-px flex-1 bg-[#f0e4d8]" aria-hidden="true" />
      </div>

      <div className="rounded-3xl border border-[#f6d5dc] bg-gradient-to-br from-[#fff5f7] via-white to-[#fff7ee] p-3 shadow-[0_12px_28px_rgba(213,121,139,0.12)] sm:p-5">
        <Link
          href={`/learn/${first.slug}`}
          className="group grid gap-3 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f4d8c4] sm:grid-cols-2 sm:items-center sm:gap-5"
        >
          <LessonArt lesson={first} large />
          <div className="space-y-2 px-1 pb-1 sm:px-0">
            <p className="inline-block rounded-full bg-[#d5798b] px-3 py-1 text-[11px] font-bold text-white">
              まずはここから・無料の動画
            </p>
            <p className="text-lg font-bold leading-snug text-[#51433c] sm:text-xl">
              第{first.no}回　{first.title}
            </p>
            <p className="text-xs leading-relaxed text-[#8b7a71] sm:text-sm">{first.lead}</p>
            <span className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#d5798b] px-5 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(213,121,139,0.3)] transition group-hover:bg-[#c96a7d] sm:w-auto">
              <Play className="h-4 w-4 fill-current" />
              第{first.no}回を見る（約{first.minutes}分）
            </span>
          </div>
        </Link>

        {rest.length > 0 && (
          <div className="mt-4 border-t border-[#f6e3dc] pt-4">
            <div className="flex items-center justify-between gap-3 px-1">
              <p className="text-xs font-semibold text-[#8b7a71]">
                {COURSE_TITLE}（全{LESSONS.length}回・無料）
              </p>
              <Link
                href="/learn"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#b06a3b] hover:underline"
              >
                一覧 <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2.5 sm:gap-4">
              {rest.map((lesson) => (
                <Link
                  key={lesson.slug}
                  href={`/learn/${lesson.slug}`}
                  className="group block space-y-1.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f4d8c4]"
                >
                  <LessonArt lesson={lesson} />
                  <p className="line-clamp-2 text-[11px] font-medium leading-snug text-[#513c32] group-hover:text-[#b06a3b] sm:text-xs">
                    {lesson.title}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

const YouTubeChannelBlock = ({ channel }: { channel: YouTubeChannelFeed }) => (
  <div className="rounded-3xl border border-[#f0e4d8] bg-white/95 p-4 shadow-[0_8px_20px_rgba(81,67,60,0.06)] sm:p-5">
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fff1f0] text-[#f02d2d]">
          <Youtube className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug text-[#513c32]">{channel.name}</p>
          <p className="text-[11px] leading-snug text-[#8b7a71] sm:text-xs">{channel.description}</p>
        </div>
      </div>
      <a
        href={channel.channelUrl}
        target="_blank"
        rel="noreferrer"
        className="shrink-0 rounded-full border border-[#f6c9c5] px-3 py-1.5 text-xs font-semibold text-[#d93025] transition hover:bg-[#fff1f0]"
      >
        チャンネルを見る
      </a>
    </div>
    {channel.videos.length > 0 && (
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {channel.videos.map((video) => (
          <a key={video.id} href={video.url} target="_blank" rel="noreferrer" className="group block space-y-1.5">
            <div className="aspect-video overflow-hidden rounded-xl bg-[#f6efe8]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={video.thumbnailUrl}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition group-hover:scale-[1.03]"
              />
            </div>
            <p className="line-clamp-2 text-xs font-medium leading-snug text-[#513c32] group-hover:text-[#b06a3b]">
              {video.title}
            </p>
            {video.publishedAt && <p className="text-[10px] text-[#a8988f]">{formatDate(video.publishedAt)}</p>}
          </a>
        ))}
      </div>
    )}
  </div>
);

const LogoutButton = () => {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const handleSignOut = async () => {
    if (pending) return;
    setPending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={pending}
      className="inline-flex items-center gap-2 rounded-full border border-[#f0e4d8] bg-white/80 px-5 py-2 text-xs font-medium text-[#8b7a71] transition hover:text-[#c62828] disabled:opacity-60"
    >
      <LogOut className="h-3.5 w-3.5" />
      {pending ? "ログアウト中..." : "ログアウト"}
    </button>
  );
};

const formatDate = (isoDate?: string) => {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("ja-JP", { year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
};
