# かんじょうにっき 引き継ぎメモ（2026-12-13）

前のセッションから次のセッションへの引き継ぎ。ここに書いてあることは 2026-12-13 時点の状態。
動かす前に、コードと DB の今の状態を自分で見て確かめること。

## 1. 基本

- サイト: かんじょうにっき（namisapo.app）。リポジトリ `jinjinsansan/tape`（Next.js のモノレポ。`apps/web` が本体）。
- DB: Supabase のプロジェクト `tape`（id `ozbajojjxylawffploch`）。
- 利用者: 仁さん（管理者）。運営名は「NAMIDAサポート協会」（「一般社団法人」は付けない。法人は休眠、個人で販売）。
- 連絡の流れ: 仁さんへの質問・報告は、すべて監督役のセッションに `send_message` で送る。仁さんに直接は聞かない。質問は 1 つずつ。
- 作業ブランチ: `claude/zealous-meitner-8e31gt`。`claude/paid-counselor-course`（有料講座）は別のセッションの担当で、混ぜない。

## 2. 仁さんの決まりごと

- データは消さない。
- 有料のサービスは足さない（全部無料で回す）。
- 本番に出す前に、出す内容を一行で見せる。出したあとは、変えたこと・確かめたことを短く報告する。
- 特商法の表示は名前のみ。運営責任者と電話番号は「請求があれば開示」。住所とメールアドレスはこれまでと同じ。
- これから作る解説動画は、最後に誘導シーンを入れる（`docs/course-video/README.md` の「最後の誘導シーン」）。

## 3. 本番に出したもの（PR #3〜#9）

| PR | 内容 |
|----|------|
| #3 | 管理系 5 テーブルの RLS 有効化。掲示板（公開日記・コメント・いいね）を終了（`/feed` は「掲示板は終了しました」、`/api/feed/**` は 410、新しい公開投稿は受け付けない）。 |
| #4 | `profiles.role` を本人が書き換えられない trigger。ミシェルの毎日の公開投稿を停止。「一般社団法人」の表記を全体から削除。 |
| #5 | ポイント・ウォレットの関数を service role 専用に。他人の公開日記を読めるポリシーとビューを閉じた。 |
| #6 | 無料でチャージできた `/api/wallet/topup` を停止（410）。管理用の集計ビューと関数を service role 専用に。 |
| #7 | 予約の支払いを PayPal の直接決済に切り替え。ウォレットとポイントの画面・受付を停止。予約を本人が直接書き換えられないようにした。 |
| #8 | Top のカードを 9 枚（3×3）に整理。2 つの YouTube チャンネルの最新動画欄を追加。ログアウトは下の小さなボタンに。 |
| #9 | フッターの YouTube・X・メンタルAIチームのボタンを削除。YouTube の取得を直した。 |

### DB の変更（migration は `supabase/migrations/20261213_*.sql`。戻し方は各ファイルの冒頭）

- `20261213_enable_rls_admin_tables.sql`
- `20261213_protect_profile_role.sql`
- `20261213_lock_point_functions_and_public_diary.sql`
- `20261213_lock_admin_stats.sql`
- `20261213_lock_booking_client_writes.sql`

ファイルにない DB の変更:
- テーブル `public.wording_backup_20261213`（文言を直す前の 6 行の控え。RLS 有効）。
- `counselors.bio` の 1 行を「NAMIDAサポート協会代表、…」に変更。ミシェルの知識 4 行から「一般社団法人」を削除。
- `notifications.body`（送信済みメールの控え 756 件）は直していない。

### 止めたが、データは残してあるもの

- 掲示板の公開日記・コメント・いいね。
- ウォレットとポイント。残高あり 50 人、合計 9,208 円分（うち付与分 8,708 円分は終了。お知らせは仁さんが自分で行う）。
- 紹介プログラム（画面がウォレット欄の中にあったため、一緒に外れた）。
- 講座の分割購入（もともと動いていなかった）。

## 4. 残っている作業

1. **YouTube 欄の確認待ち**: PR #8 のあと、本番 Top で動画が 1 本も出なかった。PR #9 で直したが、並ぶようになったかは未確認。原因も未確定（見立ては、サーバーからハンドルのページを開いたときにチャンネル ID を読み取れなかったこと）。
   - コード: `apps/web/src/lib/youtube-channels.ts`、表示は `apps/web/src/components/home-content.tsx`、テストは `apps/web/tests/youtube-channels.test.ts`。
   - `@namisapo` には、フッターにあった ID `UCHWAYMRP3Ia7CgH6sg1USGg` を `knownChannelId` として入れてある。同じチャンネルかどうかは未確認。
2. **`@shinrilogic`（ミシェルチャンネル）の ID 待ち**: 出ない場合は、ID（UC で始まる 24 文字）をもらって `knownChannelId` に書けば確実に出る。
3. **入会後 8 日目のメール**: ウォレット・ポイント・紹介の案内が残っている（`apps/web/src/server/services/onboarding-emails.ts`）。有料講座ブランチも同じ箇所を触っているので、ぶつからない順番で直す。
4. **管理者の 3 人目**: 管理者は 3 人（仁さん、あさみ、表示名がメールアドレスの 1 人）。3 人目に心当たりがあるか、仁さんの答え待ち。
5. **予約の PayPal 支払いの実地確認**: まだ誰も本番で通していない。入口は `/counselor/jin`。金額は本物（単発 11,000 円、1ヶ月コース 44,000 円）。空き枠は全員 0 件。
6. **講座の一括購入が動かない可能性**: `apps/web/src/app/api/courses/[slug]/purchase/route.ts` が、入っている PayPal の部品（`@paypal/paypal-server-sdk` 2.1.0）にない呼び出し名を使っている。購入は 0 件。未修正・未報告のままではなく、監督には伝えてある。
7. **細かい残り**: `constants/points.ts`、読むだけの `/api/wallet/balance`・`/api/points/info`・`/api/mypage/points/summary`、管理画面のウォレット・ポイントの道具はそのまま。`my-page-client.tsx` に X 連携の使われていない処理が残っている。

取りやめたもの: お客さんに送る金額固定の PayPal 支払いリンク（仁さん「今は要らない」）。何も作っていない。

## 5. 触り方と注意点

### 本番への出し方

1. 作業ブランチに push する。
2. `gh api repos/jinjinsansan/tape/pulls` でプルリクエストを作る（`gh pr` は使えない。`gh api` の REST だけ）。
3. コミットの状態で `Vercel – tape-web` が `success` になるのを待つ。もう一つの `Vercel – tape` は前から失敗し続けていて、main でも同じ。気にしなくてよい。
4. `gh api -X PUT repos/jinjinsansan/tape/pulls/N/merge -f merge_method=merge` でマージし、本番の `Vercel – tape-web` が `success` になるのを待つ。
5. 作業ブランチを `origin/main` に合わせ直して push する。

本番に出す操作は、仁さんの言葉（このセッションで直接、または監督からの Allow 付きの連絡）がないと権限の確認で止まる。

### ビルドとテスト

```
cd apps/web
NEXT_PUBLIC_SUPABASE_URL=https://ozbajojjxylawffploch.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy SUPABASE_SERVICE_ROLE_KEY=dummy npx next build
npx vitest run        # tests/**/*.test.ts だけが対象
```

- `next build` は型エラーと eslint を無視する設定。`tsc` は前からのエラーが 860 件ほどあるので、触ったファイルに新しいエラーが増えていないかだけを見る。
- ビルドすると `apps/web/public/sw.js` が書き換わる。コミットに入れない（`git checkout -- apps/web/public/sw.js`）。
- 画面を見るときは、仮のページを作って `next dev` で開き、Playwright で撮る。終わったら仮のページは消す。

### ここからできないこと

- `namisapo.app` と YouTube には、この環境から届かない（403）。本番画面と YouTube の確認は、仁さんか監督に見てもらう。
- Vercel のサーバーの記録は見られない。
- LINE ボット（`apps/line-bot`）の本番への出し方は分かっていない。
- 動画の道具は別のリポジトリ（`jinjinsansan/anger`）にあり、ここには付いていない。

### DB

- サーバーの処理は service role（`getSupabaseAdminClient()`）で書く。利用者の権限で書かせない方針で権限を絞ってある。新しい書き込みを足すときは service role を使う。
- 権限を変えたら、なりすましで確かめる。`do $$ ... $$` の中で `set_config('request.jwt.claims', …)` と `set local role` を使い、最後に `raise exception 'RESULT: %'` で結果を返すと、試した変更はすべて取り消される。
- 変える前の定義と戻し方を、migration の冒頭に書く。
- 金額: `*_cents` は「円 × 100」。PayPal に渡す日本円は `price_cents / 100`。

### PayPal

- 共通の入口は `apps/web/src/lib/paypal.ts`（`ordersController.createOrder / getOrder / captureOrder`）。環境変数は `PAYPAL_MODE`、`PAYPAL_CLIENT_ID`、`PAYPAL_SECRET`、画面側は `NEXT_PUBLIC_PAYPAL_CLIENT_ID`。値は表示しない。
- 予約の支払い: `apps/web/src/app/api/counselors/[slug]/bookings/[bookingId]/paypal/route.ts`（POST で注文を作り、PATCH で確定）。金額は必ずサーバー側で予約の記録から決める。画面のボタンは `apps/web/src/components/counselor/booking-paypal-buttons.tsx`。
- 支払いは済んだのに予約を確定できなかった場合と、支払い済みの予約がキャンセルされた場合は、管理者に通知が届く。返金は自動ではなく、PayPal の画面から手動。
- 過去のウォレットへのチャージは 5 件・143,500 円・4 人で、すべて PayPal の記録あり。無料チャージの悪用は 0 件だった。
