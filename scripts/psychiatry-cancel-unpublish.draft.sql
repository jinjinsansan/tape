-- 【下書き・未実行】心療内科キャンセルプログラムを非公開にする
-- サイト側のコードでも一覧と個別ページから隠していますが（lib/site-config.ts の HIDDEN_COURSE_SLUGS）、
-- データベースでも非公開にしておくと確実です。管理画面の講座管理で「非公開」にしても同じです。
-- 講座のデータは消えません。戻すときは published = true にします。

update public.learning_courses
   set published = false,
       updated_at = timezone('utc', now())
 where slug = 'psychiatry-cancel';

select slug, title, published from public.learning_courses order by price;
