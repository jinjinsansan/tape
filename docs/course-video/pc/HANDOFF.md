# 引き継ぎメモ（有料講座の動画 12本と、ページ側の直し）

2026-12-13 時点。ブランチ `claude/paid-counselor-course`。
**本番サイト・データベース・PayPal・migration には何も反映していない。** 反映は仁さんの「はい」の後。

## 1. 動画（12本、すべて @shinrilogic に限定公開。予約公開なし。API で確認済み）

| ID | YouTube 動画ID | 長さ | 描き直した絵 | 気になる点 |
|---|---|---|---|---|
| kz08（無料・第8回の案内） | N3urHT7Ww44 | 317秒 | なし | 29,800円・一括のみの新版。旧版 2Ta8l9TaX7k（59,800円）は YouTube から削除済み |
| pc01 | jRQRABkovgE | 705秒 | N13 | 図解のステッカー P6 が描けず P15 に差し替え |
| pc02 | ITU7YENOhJA | 685秒 | なし | |
| pc03 | kesEpxFKg9c | 697秒 | N8・N16・P3 | 44秒〜「いっしょに、見ていきましょう。」が本人の声から遠い（近さ 0.40〜0.53、基準 0.6）。5回作り直しても直らず |
| pc04 | nqWOt3idmnE | 666秒 | なし | |
| pc05 | ErGcTKvf0Ys | 663秒 | なし | 518秒〜「そう、体で、感じられたのです。」が本人の声から遠い（0.53）。作り直していない |
| pc06 | VVHjf8qJuNk | 691秒 | N5 | N5 は首もとのスパゲッティが少し不自然 |
| pc07 | o9sUca_zHaE | 672秒 | P3（描き足し）・P5 | P5 は薬びん→聴診器に変えた |
| pc08 | 3z0Mns4Z60g | 688秒 | N11 | 顔に血のような表現があったため |
| pc09 | jz7FStlyM1w | 692秒 | なし | 36秒〜「いっしょに、見ていきましょう。」が本人の声から遠い（0.48）。1回作り直しても直らず |
| pc10 | FkjQportuJw | 617秒 | なし | |
| pc11 | Dpxxakeg28M | 696秒 | なし | 通信切れで欠けたステッカー P5・P9 は描き足して組み立て直した |

- 台本は書き直していない。例外は pc03 の読みまちがい対策（動画づくり用の写しで「見て」→「みて」）だけで、このリポジトリの台本はそのまま。
- 値段が出てくる動画は kz08 だけ。pc01〜pc11 に値段は出てこない。
- mp4 と作業フォルダは作業用コンテナの中だけ（消える）。作り直すときは `RENDER.md` の手順でもう一度作る。
- 動画ID の一覧は `ids.json`、kz08 は `apps/web/src/content/tape-basics.ts` の `youtubeId`。

## 2. ブランチに入っている変更（未反映）

- 価格 59,800円 → 29,800円（文言）：`tape-basics.ts`、`michelle-sales.ts`、`kz08/script.txt`、`kz08/diagrams.json`、`SYLLABUS.md`。
- 1回ずつの購入（1回 6,000円）をやめた：`courses.ts` に `purchasable: false`、`detail/route.ts`、`installments/purchase/route.ts`。すでに1回買いした人の視聴権は残る。
- 一括購入（PayPal）の直し：`api/courses/[slug]/purchase/route.ts`。古いコードは SDK に無いメソッド名（`ordersCreate` / `ordersCapture`）を呼んでいて、買えない状態だった。`@/lib/paypal`（ウォレットのチャージと同じ）を使い、`createOrder` / `captureOrder` に直した。支払い額が講座の価格以上か・通貨が合うかも確かめる。
- `course-purchase-modal.tsx`：PayPal のクライアントID は `NEXT_PUBLIC_PAYPAL_CLIENT_ID` を先に見る。
- SQL（3つとも**未実行**）
  - `db_price_29800.sql`：講座の価格を 29,800 にする。PayPal の請求額はこの値から作られる。
  - `db_update.sql`：第1〜11回のタイトル・動画リンク・長さ・文字起こしを差し替える（`make_db_sql.py ids.json` で作った）。
  - `db_protect_videos.sql`：動画リンクと文字起こしを外から読めなくする。
- `supabase/migrations/20241211_…sql` の 59800 は触っていない（過去の migration のため）。

## 3. 確かめていないこと

- ウェブの変更の型チェック・ビルド（作業環境に node_modules が無い。このリポジトリはビルド時の型エラーを無視する設定）。
- PayPal で実際に買えるか（サンドボックスやプレビューで未確認）。
- デプロイ先に `NEXT_PUBLIC_PAYPAL_CLIENT_ID`・`PAYPAL_CLIENT_ID`・`PAYPAL_SECRET` が入っているか。
- SQL 3つは一度も流していない。`make_db_sql.py` の中のレッスンID は 12/13 に DB で確認したものという前提。

## 4. 本番に出すときの順番（仁さんの「はい」の後）

1. DB の控えを取る（各 SQL の先頭の select の結果を保存）。
2. プレビューにブランチを出し、サンドボックスで一括購入を1回通す。
3. `db_price_29800.sql` を流し、数分以内にブランチを本番に出す（ページの文言と請求額をそろえるため）。
4. `db_update.sql` を流す。必要なら `db_protect_videos.sql` も。
5. 確かめる：講座ページが 29,800円、PayPal の請求額が 29,800円、1回買いのボタンが出ない、買った人だけ動画が見られる、第8回の案内ページの動画が新版。

## 5. 動画づくりでつまずいた所

- 声づくりは1本で約 8〜9GB のメモリを使う。同時に2つ動かすと片方が落ちる。**必ず1つずつ**。
- 絵のチェックで引っかかった絵やステッカーは描かれないまま残ることがあり、図解に絵が出ない。組み立て後に「無いステッカー・無い絵」を数える。通信切れで絵の工程が途中で止まることもある（やり直せば欠けた分だけ描く）。
- `--only voice` は voice.wav が台本より新しいと何もしない。
- 「別人の声」と出る短い文は、作り直しても直らないことが多い。
- 上げた直後は YouTube の長さが 0 と返る（処理中）。長さは mp4 から取る。
- 投稿の道具は URL を `youtube.com/shorts/…` と表示するが、横長・約10分なので Shorts ではない。
- どの動画を上げたかの記録（`youtube/uploads.json`）は anger の作業フォルダの中だけで、どこにも push していない。
