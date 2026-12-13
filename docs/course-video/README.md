# 講座動画の作り方（テープ式心理学 はじめての講座）

無料の読む講座（`apps/web/src/content/tape-basics.ts`・全7回）を、1回1本の動画にする。
道具は `jinjinsansan/anger` の解説動画パイプライン（ミシェルYouTubeと同じ・費用0円）。
1本ごとに新しい小さなセッションで作る（Opus は台本だけ。残りはスクリプト）。

## 置き場所
- 文字のファイル（Claude が書くもの）：このリポジトリの `docs/course-video/kzNN/`
  （script.txt・shots.txt・CHARS.txt・diagrams.json・scenes.txt・style.txt）。第1回 `kz01/` が見本。
- 作業は anger の `explainers/kzNN/` に写して行う。人物表は `explainers/ex11/img2/A.png` を
  `explainers/kzNN/img2/A.png` に写す（主人公サキで全回そろえる）。
- 絵・声・mp4 はリポジトリに入れない（anger の `videos/kzNN.mp4` にできる）。

## 準備（セッションごとに1回・anger の中で）
```
bash tools/fetch_voice_ref.sh
python3 -m venv /root/voice-venv && /root/voice-venv/bin/pip install -q qwen-tts soundfile speechbrain faster-whisper
pip install -q faster-whisper && python3 -m pip install -q -r requirements.txt
uv venv -q --python 3.11 /root/imgcheck-venv && uv pip install -q --python /root/imgcheck-venv/bin/python dghs-imgutils onnxruntime
```

## 作る（裏で動かし、終わりの合図を待つ。声は4分半の台本で約30分）
```
python3 tools/explainer_pipeline.py explainers/kzNN --only images      # 絵（声と並行でよい）
VOICE_PY=/root/voice-venv/bin/python python3 tools/explainer_pipeline.py explainers/kzNN --only voice
VOICE_PY=/root/voice-venv/bin/python python3 tools/explainer_pipeline.py explainers/kzNN --only check
python3 tools/explainer_pipeline.py explainers/kzNN --only diagrams
python3 tools/explainer_pipeline.py explainers/kzNN --from beats       # beats→本編→コマ一覧
```
見るのは `out/image_check.txt`・`out/contact.jpg`・`out/voice_check.txt`・`out/frames.jpg` だけ。
描き直しは `python3 tools/batch_images.py explainers/kzNN N5`。

## 講座向けに変えた点
- パイプラインの **`--upload` は付けない**（ショート前提・非公開で上がるため）。本編だけを下の「YouTube への上げ方」で限定公開にする。
- ショート・thumbs.json・chapters.txt は作らない（`short/short.json` が無ければ short の段は自動で飛ぶ）。
- 台本の形：共感 → 今日学ぶこと → 中身（図解）→ ある女性の話（架空・サキ）→ 医療の一文 → まとめ3つ → 次回予告 → LINE → 最後の誘導シーン（下）。
  約1,700字（4〜5分）。中身は tape-basics.ts の該当回から。治療・診断・効果の約束は書かない。
- 図解の字は `diagrams.json` の letter を "k" に（scenes.txt では k0, k1…）。表紙の sub は「はじめての講座　第N回」。
- 読み：「仁」は「じん」、年は「二千二十三年」と書く（読み違い防止）。

## 最後の誘導シーン（仁さん決定 12/13・これから作る解説動画すべて）
これから作る解説動画は、毎回、いちばん最後に次の誘導シーンを入れる（講座動画に限らず全部）。
script.txt の最後に、この2文をそのまま足す（言い回しは回ごとに変えない）。
```
よければ、ミシェルのLINEから、かんじょうにっきのサイトに、お越しください。
テープ式心理学を、基礎から、学べます。
```
- scenes.txt の最後に、この2文のための1コマを足す（サキが笑顔でスマホを持つ絵など。画面は見せない）。
- 概要欄の「▼講座のページ」「▼ミシェルにLINEで無料相談」の2つのリンクは今のまま残す（誘導先と同じ）。
- もう上げた第1〜7回は作り直さない。

## つまずいた所（第1回・第2回）
- style.txt の見本の絵に男女2人が写っているため、「人のいない部屋」の絵（no-ref）には
  その2人が出てしまう。人のいない場面は、手元・物のアップにするか、図解にする。
- 主人公が別人に描かれたら、shots.txt の文に見た目（brown bob with bangs, beige cardigan, blue lanyard）を足して描き直す。

- 絵が「Your output has been flagged」で1枚だけ描かれないことがある（一覧に無い番号を探す）。shots.txt の文を言いかえて、その番号だけ描き直す。
- 傘・手元だけの no-ref の絵にも知らない人の顔が出た。主人公サキの上半身（Only SAKI in the scene, upper body）にすると安定する。
- 図解の小さい人（P の絵）は服を書かないと肌着のようになる。「wearing a beige cardigan, full body」と書く。
- 「living room / sofa」と部屋を書くと、サキひとりの絵でも知らない男の人が出た（第3回）。「close shot, nobody else, upper body filling the frame, plain curtain / plain blurred background」にすると出ない。
- 図解に5つ並べる型はない。5つの物は remember（3つ）＋ compare（2つ）の2枚に分けるとはみ出さない（第3回）。
- 親と子の2人の絵に、知らない男の人が出た（第4回）。親は「手前にぼかした後ろ頭と肩だけ・顔は見せない」、子を主役にして「Exactly two people, no men, plain wall」と書くと出ない。
- 図解 remember の lines は、2行の箱と1行の箱を混ぜると間がそろわない。3つとも同じ行数にする。tag が長いと h1 が折れるので tag は短く（第4回）。
- 家の場面は「no lanyard」と書くだけでは名札ひもが出ることがある（人物表に写っているため）。「NO lanyard and NO ID card, nothing hanging around her neck, bare blouse collar」と書いて、その番号だけ描き直すと消える（第5回）。
- 1文だけの短い声のかたまりは voice_check で「別人の声（近さ0.6弱）」になりやすい。`out/cache/` のその文の wav を消して voice をやり直すと直る（ほかは再利用で数分）（第5回）。
- 描き直しが「HTTP Error 429」で止まることがある。1〜2分待って同じ命令をもう一度（第6回）。
- スマホは「seen from the back」だけだと画面が見える。「we see only the plain back of the phone, the screen faces her」と書く。机の上の紙に字のような線が出たら「chest up, no table surface visible」にする（第6回）。
- 図解 quotes の3つの言葉は、1つ14字くらいまで。長いと折れて下の箱に重なる。4つめの言葉は bottom に入れる（第7回）。

## YouTube への上げ方（限定公開・仁さん決定 12/12）
本編 `videos/kzNN.mp4` だけを **限定公開（unlisted）** で上げる。公開・予約公開はしない（`--privacy public`・`--publish-at`・`schedule` は使わない）。
1. anger に `youtube/kzNN.md` を作る（`## 題` と `## 概要欄` の2つの見出しが要る。形は下。回の番号・題・2行目の説明だけ変える）。
2. 上げる（認証は環境変数 YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET / YOUTUBE_REFRESH_TOKEN。値は表示しない）。
```
python3 -X utf8 tools/youtube_upload.py upload kzNN --privacy unlisted --dry-run   # 題と概要欄の確認だけ
python3 -X utf8 tools/youtube_upload.py upload kzNN --privacy unlisted             # 送る。動画IDが出る
```
   表示は「https://youtube.com/shorts/ID」と出るが、横長の本編なので `https://youtu.be/ID` で見られる。
   サムネイルは4秒目のコマが自動で付く。記録は anger の `youtube/uploads.json`（commit しない）。同じ回の2度目は止まる。
3. 確かめる（privacyStatus が unlisted であること）。
```
python3 - <<'PY'
import sys; sys.path.insert(0, "tools"); import youtube_upload as y
tok = y.access_token(y.load_secrets())
it = y.api(tok, "videos", part="snippet,status,contentDetails", id="動画ID")["items"][0]
print(it["snippet"]["title"], it["status"]["privacyStatus"], it["contentDetails"]["duration"])
PY
```
4. tape の `apps/web/src/content/tape-basics.ts` の該当回に `youtubeId: "動画ID"` を1行足す（下）。

`youtube/kzNN.md` の形（第1回・第2回と同じ）：
```
## 題（100字以内）
【はじめての講座 第N回】（回の題）｜（ひとことの説明）

## 概要欄
無料の講座「テープ式心理学 はじめての講座」の第N回です。
（この回の中身を2〜3文で）

▼講座のページ（文章で読む・全7回・無料）
https://namisapo.app/learn

▼ひとりで向き合うのがつらいときは、ミシェルにLINEで無料相談（友だち追加）
https://line.me/R/ti/p/@231bgxmq

※例え話の人物は、架空の人です。
※語りはテープ式心理学のカウンセラー本人の声を AI で合成しています。絵は AI で作成しています。監修：NAMIDAサポート協会（テープ式心理学）
※テープ式心理学は医療の代わりになるものではありません。眠れない日や食べられない日が続くときは、医療機関にも相談してください。通院やお薬を自分の判断でやめないでください。

#テープ式心理学 #ミシェルのLINE相談室
```

## サイトへの載せ方（仁さん決定 12/12）
YouTube に「限定公開」で上げ、講座ページに埋め込む（上げ方は上）。
上げたら `apps/web/src/content/tape-basics.ts` の該当回に `youtubeId: "動画ID"` を1行足すだけで、
`/learn/<slug>` の題の下に動画が出る（入れていない回は文章だけ）。
