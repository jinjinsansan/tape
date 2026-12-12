import type { Metadata } from "next";
import Link from "next/link";
import {
  DISCLOSE_ON_REQUEST,
  LEGAL_UPDATED_AT,
  OPERATOR_ADDRESS,
  OPERATOR_EMAIL,
  OPERATOR_NAME
} from "@/lib/site-config";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "特定商取引法に基づく表示 | かんじょうにっき"
};

const rows: { label: string; value: string }[] = [
  { label: "販売事業者", value: OPERATOR_NAME },
  { label: "運営責任者", value: DISCLOSE_ON_REQUEST },
  { label: "所在地", value: OPERATOR_ADDRESS },
  { label: "電話番号", value: DISCLOSE_ON_REQUEST },
  { label: "メールアドレス", value: OPERATOR_EMAIL },
  { label: "販売価格", value: "各商品・サービスのページに税込で表示しています。" },
  { label: "代金以外の費用", value: "インターネット接続料・通信料はお客様のご負担となります。" },
  { label: "支払方法", value: "PayPal（PayPal残高・クレジットカード）、サイト内ウォレット" },
  { label: "支払時期", value: "カウンセリング：予約確定時。講座：購入時。ウォレットへのチャージ：チャージ時。" },
  { label: "提供時期", value: "カウンセリング：予約した日時。講座：支払い完了後すぐ。" },
  {
    label: "キャンセル・返金",
    value:
      "カウンセリング：各カウンセラーのページに記載のキャンセル規定のとおりです（確定後24時間以内のキャンセルは50%のキャンセル料）。カウンセラー都合の場合は全額返金します。講座：動画コンテンツのため購入後の返金はできません。ポイント：返金はできず、付与日から6か月で失効します。"
  },
  { label: "動作環境", value: "最新版のブラウザ（スマートフォン・パソコン）" },
  { label: "その他", value: "本サービスは医療行為ではありません。" }
];

export default function TokushohoPage() {
  return (
    <>
      <main className="min-h-screen bg-tape-cream px-4 py-12 md:px-8">
        <div className="mx-auto max-w-3xl space-y-6">
          <header className="space-y-2 text-center">
            <p className="text-xs font-semibold tracking-[0.4em] text-tape-light-brown">LEGAL</p>
            <h1 className="text-2xl font-bold text-tape-brown md:text-3xl">特定商取引法に基づく表示</h1>
          </header>

          <section className="rounded-3xl border border-tape-beige bg-white p-6 text-sm text-tape-brown shadow-sm">
            <dl className="divide-y divide-tape-beige">
              {rows.map((row) => (
                <div key={row.label} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-4">
                  <dt className="font-semibold">{row.label}</dt>
                  <dd className="break-words leading-relaxed text-tape-brown/90">{row.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-tape-light-brown">最終更新日: {LEGAL_UPDATED_AT}</p>
          </section>

          <p className="text-center text-xs text-tape-light-brown">
            <Link href="/terms" className="underline">利用規約</Link>
            {" ・ "}
            <Link href="/privacy" className="underline">プライバシーポリシー</Link>
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
