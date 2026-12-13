-- 2026-12-13 管理用の集計が、未ログイン（anon）やログインした人（authenticated）から読めたのを閉じる。
--   ビュー: admin_counselor_booking_summary / admin_counselor_booking_monthly（予約数と売上）
--           admin_user_share_stats（利用者の表示名・X のユーザー名・シェア数）
--   関数:   admin_point_totals / admin_point_action_breakdown / admin_point_redemption_breakdown
-- アプリはどれもサーバー（service role）からだけ使っているので、service role だけに絞る。
-- ビューや関数の中身は変えていない。
--
-- 元に戻すとき:
--   grant all on public.admin_counselor_booking_summary, public.admin_counselor_booking_monthly,
--     public.admin_user_share_stats to anon, authenticated;
--   grant execute on function public.admin_point_totals(), public.admin_point_action_breakdown(),
--     public.admin_point_redemption_breakdown() to anon, authenticated;（元は PUBLIC にも実行権あり）

revoke all on public.admin_counselor_booking_summary from anon, authenticated;
revoke all on public.admin_counselor_booking_monthly from anon, authenticated;
revoke all on public.admin_user_share_stats from anon, authenticated;

revoke execute on function public.admin_point_totals() from public, anon, authenticated;
revoke execute on function public.admin_point_action_breakdown() from public, anon, authenticated;
revoke execute on function public.admin_point_redemption_breakdown() from public, anon, authenticated;

grant execute on function public.admin_point_totals() to service_role;
grant execute on function public.admin_point_action_breakdown() to service_role;
grant execute on function public.admin_point_redemption_breakdown() to service_role;
