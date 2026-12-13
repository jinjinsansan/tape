-- 管理・運用系の5つの表で RLS が無効のままで、anon キーで誰でも読み書きできたのを閉じる。
--
-- 使われ方（2026-12-13 にコードを確認）:
--   audit_logs / notification_deliveries / admin_broadcasts / x_post_logs
--     → サーバー（web・telegram-bot）から service role でのみ使用。
--       service role は RLS を素通りするので、方針（policy）なしで閉じる。
--   admin_settings
--     → ほぼ service role。管理画面の「AI設定」API（/api/admin/diary/ai-settings）だけが
--       ログイン中の管理者本人の権限で読み書きするため、管理者だけに許す方針を1つ付ける。

alter table public.audit_logs enable row level security;
alter table public.notification_deliveries enable row level security;
alter table public.admin_broadcasts enable row level security;
alter table public.admin_settings enable row level security;
alter table public.x_post_logs enable row level security;

-- anon / authenticated の表権限も外す（RLS と二重に閉じる）
revoke all on table public.audit_logs from anon, authenticated;
revoke all on table public.notification_deliveries from anon, authenticated;
revoke all on table public.admin_broadcasts from anon, authenticated;
revoke all on table public.x_post_logs from anon, authenticated;
revoke all on table public.admin_settings from anon, authenticated;
grant select, insert, update on table public.admin_settings to authenticated;

drop policy if exists admin_settings_admin_all on public.admin_settings;
create policy admin_settings_admin_all on public.admin_settings
  for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );
