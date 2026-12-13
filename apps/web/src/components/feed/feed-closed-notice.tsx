import Link from "next/link";

import { Button } from "@/components/ui/button";

export function FeedClosedNotice() {
  return (
    <div className="bg-gradient-to-b from-[#fffaf4] via-[#f8f3ff] to-[#f3fbff]">
      <main className="flex min-h-screen items-center justify-center px-4 py-12">
        <div className="mx-auto max-w-md space-y-5 rounded-3xl border border-[#f0e4d8] bg-white/90 p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#51433c]">掲示板は終了しました</h1>
          <p className="text-sm leading-relaxed text-[#8b7a71]">
            「みんなの日記」は終了しました。これまでご利用いただき、ありがとうございました。
            <br />
            ご自分の感情日記は、これまでどおり書いて読み返すことができます。
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/diary">
              <Button className="rounded-full bg-tape-brown text-white hover:bg-tape-brown/90">感情日記を書く</Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="rounded-full">
                ホームに戻る
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
