import Link from "next/link";
import { SITE_NAME_JP } from "@/lib/branding";
import { LEGAL_UPDATED_AT, LINE_NAME, OPERATOR_NAME } from "@/lib/site-config";

export default function TermsPage() {
  const sections = [
    {
      title: "第1条（適用）",
      body: `本規約は、${SITE_NAME_JP}サービス（以下「本サービス」）の利用条件を定めるものです。利用者は本規約に同意のうえ、本サービスを利用するものとします。`
    },
    {
      title: "第2条（運営者）",
      body: `本サービスは${OPERATOR_NAME}（以下「当法人」）が運営します。`
    },
    {
      title: "第3条（アカウント管理）",
      body: "利用者は登録情報を正確に保ち、第三者に共有・譲渡してはなりません。アカウントの不正利用によって生じた損害について、当法人は故意または重過失がない限り責任を負いません。"
    },
    {
      title: "第4条（禁止事項）",
      body: "他者を誹謗中傷する行為、法令や公序良俗に反する行為、本サービスの運営を妨げる行為などを禁止します。"
    },
    {
      title: "第5条（ポイントの購入・失効）",
      body: "本サービスで購入したポイントは決済完了後の返金・キャンセルができず、現金との交換も認められません。また、購入したポイントおよび日記投稿などにより付与されたポイントは、付与日から6か月を経過すると自動的に失効します。"
    },
    {
      title: "第6条（サービス提供の停止等）",
      body: "当法人は、システム保守や不可抗力により本サービスの提供を一時停止または終了する場合があります。これに伴い利用者に生じた損害について、当法人は責任を負いません。"
    },
    {
      title: "第7条（有料サービス）",
      body: "有料サービスの料金、支払い、キャンセルおよび返金は「特定商取引法に基づく表示」に従います。"
    },
    {
      title: "第8条（ミシェルへの相談）",
      body: `AIカウンセラー「ミシェル」への相談は、LINEの「${LINE_NAME}」で無料で受けられます。本サイトでのミシェル有料プランは終了しました。`
    },
    {
      title: "第9条（AIの応答）",
      body: "ミシェルはAIです。回答は人が確認していない場合があり、診断や治療ではありません。"
    },
    {
      title: "第10条（医療との関係）",
      body: "本サービスは心理的サポートを目的としていますが、医療行為ではありません。通院や服薬をしている方は、自分の判断で中止せず主治医に相談してください。命の危険を感じるときは、すぐに119番か公的な相談窓口に連絡してください。"
    }
  ];

  return (
    <main className="min-h-screen bg-tape-cream px-4 py-12 md:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="space-y-2 text-center">
          <p className="text-xs font-semibold tracking-[0.4em] text-tape-light-brown">TERMS</p>
          <h1 className="text-3xl font-bold text-tape-brown">利用規約</h1>
          <p className="text-sm text-tape-light-brown">本サービスをご利用いただく前に、必ず本規約をお読みください。</p>
        </header>

        <section className="rounded-3xl border border-tape-beige bg-white p-6 shadow-sm space-y-6 text-sm text-tape-brown">
          {sections.map((section) => (
            <article key={section.title} className="space-y-2">
              <h2 className="text-base font-semibold text-tape-brown">{section.title}</h2>
              <p className="leading-relaxed text-tape-brown/90">{section.body}</p>
            </article>
          ))}
          <p className="text-xs text-tape-light-brown">
            <Link href="/legal/tokushoho" className="underline">特定商取引法に基づく表示</Link>
          </p>
          <p className="text-xs text-tape-light-brown">最終更新日: {LEGAL_UPDATED_AT}</p>
        </section>
      </div>
    </main>
  );
}
