-- 【下書き・未実行】心療内科キャンセルプログラムの名前と見せ方の変更
-- 本番のデータベースがすぐ変わるので、仁さんが文面を確かめてから Supabase の SQL Editor で実行してください。
-- 動画そのものは変わりません。変わるのは講座名・概要・第1回と第3回の題・第3回の説明です。
-- 実行前の値は、先に下の SELECT で控えてください（元に戻すときに使います）。

-- 0) 実行前の控え
select 'course' as kind, slug, title, subtitle, description from public.learning_courses where slug = 'psychiatry-cancel';
select 'module' as kind, m.title, m.summary
  from public.learning_course_modules m
  join public.learning_courses c on c.id = m.course_id
 where c.slug = 'psychiatry-cancel';
select 'lesson' as kind, slug, order_index, title, summary
  from public.learning_lessons
 where slug like 'psychiatry-cancel-lesson-%' order by order_index;

begin;

-- 1) 講座名・副題・概要
update public.learning_courses
   set title = '薬だけに頼らない、心のセルフケア講座',
       subtitle = '医療と並行して、自分でも感情を整える',
       description = '医療と並行して、自分でも感情を整える方法を学ぶ無料講座です。',
       updated_at = timezone('utc', now())
 where slug = 'psychiatry-cancel';

-- 2) モジュール（章）の名前と概要
update public.learning_course_modules m
   set title = '薬だけに頼らない、心のセルフケア講座',
       summary = '心の仕組みを知り、苦しい感情との付き合い方を、医療と並行して学ぶプログラム'
  from public.learning_courses c
 where c.id = m.course_id
   and c.slug = 'psychiatry-cancel';

-- 3) 第1回の題（講座名が入っているため）
update public.learning_lessons
   set title = '心のセルフケア講座① はじめに'
 where slug = 'psychiatry-cancel-lesson-1';

-- 4) 第3回の題と説明
update public.learning_lessons
   set title = '病名と、あなたの心の仕組みは別のもの',
       summary = '病名がつくことと、あなたの心の中で何が起きているかは、別の話です。この回では、「私は◯◯病だから」と考えを止めてしまうと、本当に向き合いたい気持ちや出来事が見えにくくなることを、息子さんを亡くしたお母さんの例を通してお話しします。病名や治療を否定する回ではありません。治療を続けながら、自分の心の中にある悲しみや思い込みにも目を向けていくための回です。お薬は自分の判断でやめたり減らしたりせず、必ず主治医と相談してください。'
 where slug = 'psychiatry-cancel-lesson-3';

-- 確かめてから commit; （やめるときは rollback;）
select slug, order_index, title from public.learning_lessons
 where slug like 'psychiatry-cancel-lesson-%' order by order_index;
-- commit;
