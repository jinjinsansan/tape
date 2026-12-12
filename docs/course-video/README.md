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
- **`--upload` は付けない**（YouTube に上げない）。動画の置き場所は仁さんに確認中。
- ショート・youtube/*.md・thumbs.json・chapters.txt は作らない。
- 台本の形：共感 → 今日学ぶこと → 中身（図解）→ ある女性の話（架空・サキ）→ 医療の一文 → まとめ3つ → 次回予告 → LINE。
  約1,700字（4〜5分）。中身は tape-basics.ts の該当回から。治療・診断・効果の約束は書かない。
- 図解の字は `diagrams.json` の letter を "k" に（scenes.txt では k0, k1…）。表紙の sub は「はじめての講座　第N回」。
- 読み：「仁」は「じん」、年は「二千二十三年」と書く（読み違い防止）。

## つまずいた所（第1回）
- style.txt の見本の絵に男女2人が写っているため、「人のいない部屋」の絵（no-ref）には
  その2人が出てしまう。人のいない場面は、手元・物のアップにするか、図解にする。
- 主人公が別人に描かれたら、shots.txt の文に見た目（brown bob with bangs, beige cardigan, blue lanyard）を足して描き直す。

## サイトへの載せ方（仁さん決定 12/12）
YouTube に「限定公開」で上げ、講座ページに埋め込む。**アップは仁さんが言うまでしない。**
上げたら `apps/web/src/content/tape-basics.ts` の該当回に `youtubeId: "動画ID"` を1行足すだけで、
`/learn/<slug>` の題の下に動画が出る（入れていない回は文章だけ）。
