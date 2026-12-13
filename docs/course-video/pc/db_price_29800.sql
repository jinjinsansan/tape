-- 有料講座「テープ式心理カウンセラー育成講座」の価格を 59,800円 → 29,800円にする（仁さん決定 12/13）。
-- DB の変更なので、仁さんのはいの後に流す。まだ流していない。
-- PayPal の請求額は、購入のとき learning_courses.price から作られる（apps/web/src/app/api/courses/[slug]/purchase/route.ts）。
-- なので、この SQL を流すと同時に請求額も 29,800円になる。ページの文言（ブランチ）と同じときに出す。
begin;
-- 元に戻すための控え（実行前に結果を保存する）
select id, slug, title, price, currency, updated_at from public.learning_courses where slug = 'counselor-training';
update public.learning_courses
   set price = 29800, updated_at = timezone('utc', now())
 where slug = 'counselor-training' and price = 59800;
-- 確かめ（price が 29800 であること）
select slug, price, currency from public.learning_courses where slug = 'counselor-training';
commit;
-- 戻すとき: update public.learning_courses set price = 59800 where slug = 'counselor-training';
