# 有料講座の動画（pc01〜pc11）と第8回（kz08）を作る手順

台本・絵の指示・図解・YouTube の題と概要欄は、この tape リポジトリの `docs/course-video/<ID>/` にそろっている
（kz08・pc01〜pc11。各フォルダに script.txt・shots.txt・CHARS.txt・diagrams.json・scenes.txt・style.txt・youtube.md）。
作り方は `../README.md` と同じ（anger の解説動画パイプライン）。**Cloudflare（絵・声の参照）と YouTube の鍵がある環境（Default）で動かす。**

## 1本ずつ（トークン節約：1本ごとに新しいヘルパー。台本はもうあるので Opus は要らない）
1. anger の `explainers/<ID>/` に6つを写し、`explainers/ex11/img2/A.png` を `explainers/<ID>/img2/A.png` に写す。
2. README の「作る」の5つの命令（images・voice・check・diagrams・--from beats）。有料回は約11分なので声は1時間ほど。
3. `out/image_check.txt`・`out/contact.jpg`・`out/voice_check.txt`・`out/frames.jpg` を見て、悪い絵だけ描き直す。
4. `youtube.md` を anger の `youtube/<ID>.md` に写し、README の手順で **限定公開（unlisted）** で上げる。公開・予約はしない。
5. 動画IDと秒数を `docs/course-video/pc/ids.json` に足す（kz08 は `apps/web/src/content/tape-basics.ts` の next-step に `youtubeId`）。
6. mp4 は anger の `videos/<ID>.mp4`（リポジトリに入れない）。

## サイトへの反映（仁さんのはいが要る）
- kz08：tape-basics.ts に youtubeId を足して、プレビューで確かめてから本番へ。
- pc01〜pc11：`python3 make_db_sql.py ids.json > db_update.sql` で SQL を作る。DB の変更なので、仁さんのはいの後に流す
  （今の動画のリンクは SQL の最初の select で控えを取る）。

## 決まり（仁さんのはい 12/13 9:28：「進めて」）
- 12本（kz08・pc01〜pc11）を作り、@shinrilogic に **限定公開** で上げるところまで。公開・予約公開はしない。
- サイト（本番）とデータベースは変えない。作業ブランチ `claude/paid-counselor-course` に、kz08 の youtubeId と `pc/ids.json` だけを commit して push。
- トークン節約：1本ごとに新しい小さなヘルパー、台本は書き直さない（直すのは読み違い・絵の描き直しだけ）、余計な文書を読まない。
- 途中の報告はしない。12本終わったら、1回だけ短く報告（動画ID・長さ・描き直した絵・気になった点）。
