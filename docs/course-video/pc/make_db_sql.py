"""有料講座の動画を差し替える SQL を作る（実行はしない。仁さんのはいの後に流す）。
使い方: python3 make_db_sql.py ids.json > db_update.sql
ids.json = {"pc01": {"id": "YouTube動画ID", "sec": 動画の秒数}, ...}
"""
import json, sys, pathlib
HERE = pathlib.Path(__file__).parent
LESSON = {  # learning_lessons.id（counselor-training の第1〜11回、12/13 に DB で確認）
 "pc01": "d50dbe19-cb6e-403a-b6e7-23e006b0262d", "pc02": "24d7d01f-cfb2-43b2-9768-3901611f6354",
 "pc03": "1c9c3c3e-22d2-4359-927f-2ea292719c92", "pc04": "73447375-1d5d-4aab-a233-14e55cfa0da7",
 "pc05": "743b00d2-f279-45e0-b4e4-133e4cbad1a6", "pc06": "c9fbfa3c-b092-49c1-b3af-73affbe40fe2",
 "pc07": "4c5a2ffc-2248-43e4-a2f3-229277ed3e84", "pc08": "b3c2eeab-feb3-4f94-8cb9-c0c7d0b311ac",
 "pc09": "0b53545f-da04-48e2-ae74-f3ab11271057", "pc10": "80286aa6-87c9-4bfd-9aad-cdc1b533bbb3",
 "pc11": "f8cb08e3-62bc-468f-a52a-711ec39835c0"}
titles = json.load(open(HERE / "titles.json", encoding="utf-8"))
ids = json.load(open(sys.argv[1], encoding="utf-8"))
q = lambda s: "'" + s.replace("'", "''") + "'"
out = ["begin;", "-- 元に戻すための控え（実行前に結果を保存する）",
       "select id, title, summary, video_url, video_duration_seconds, transcript from learning_lessons where id in (%s);"
       % ", ".join(q(v) for v in LESSON.values())]
for k, lid in LESSON.items():
    if k not in ids:
        continue
    n = int(k[2:])
    script = (HERE.parent / k / "script.txt").read_text(encoding="utf-8").strip()
    title = f"第{n}回 {titles[k]}"
    summary = f"テープ式心理カウンセラー育成講座の第{n}回。{titles[k]}。"
    out.append(
        f"update learning_lessons set title={q(title)}, summary={q(summary)}, "
        f"video_url={q('https://youtu.be/' + ids[k]['id'])}, video_duration_seconds={int(ids[k]['sec'])}, "
        f"transcript={q(script)} where id={q(lid)};")
    out.append(f"update learning_course_modules set title={q(title)} where id=(select module_id from learning_lessons where id={q(lid)});")
out.append("commit;")
print("\n".join(out))
