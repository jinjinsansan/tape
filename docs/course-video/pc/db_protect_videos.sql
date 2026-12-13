-- 有料講座の動画リンクと文字起こしを、サイトの外（公開キー）から読めないようにする。
-- サイトはサーバー側（service role）で読むので影響はない（ブラウザ側で learning_lessons を読むコードはない・12/13 確認）。
-- DB の変更なので、仁さんのはいの後に流す。
revoke select on table public.learning_lessons from anon, authenticated;
grant select (id, module_id, slug, order_index, title, summary, video_duration_seconds, requires_quiz, created_at, updated_at)
  on table public.learning_lessons to anon, authenticated;
