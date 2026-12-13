-- 2026-12-13 ふさいだ穴は2つ。
--
-- (1) ポイント・ウォレット・お知らせの関数（SECURITY DEFINER）が、未ログイン（anon）や
--     ログインした人（authenticated）から /rest/v1/rpc/... で直接呼べた。
--     たとえば perform_wallet_transaction で、誰のウォレットにも残高を足せた。
--     アプリはどれもサーバー（service role）からだけ呼んでいるので、service role だけに絞る。
--     record_referral_diary_day も中で award_points を呼ぶので同じ扱いにする。
--
-- (2) 掲示板（みんなの日記）は終了したが、公開（visibility = 'public'）の日記・感情・コメント・
--     リアクションを誰でも読める方針と、ビュー emotion_diary_public_feed が残っていた。
--     本人と管理者だけが読めるようにする。データは消さない・visibility も変えない。
--
-- 元に戻すとき:
--   (1) grant execute on function <下の5つ> to anon, authenticated;（元は PUBLIC にも実行権あり）
--   (2) create policy diary_entries_select_public on public.emotion_diary_entries
--         for select using (visibility = 'public'::diary_visibility);
--       drop policy diary_entries_select_admin on public.emotion_diary_entries;
--       diary_feelings_access / diary_comments_select / diary_reactions_select は、下の using の
--       「auth.uid() = e.user_id」の横に「or e.visibility = 'public'::diary_visibility」を足し、
--       管理者の exists(...) を外した形が元の定義。
--       alter view public.emotion_diary_public_feed reset (security_invoker);
--       grant all on public.emotion_diary_public_feed to anon, authenticated;

-- ---------- (1) 関数 ----------
revoke execute on function public.award_points(uuid, public.point_action, text, jsonb) from public, anon, authenticated;
revoke execute on function public.perform_wallet_transaction(uuid, bigint, boolean, public.transaction_type, jsonb) from public, anon, authenticated;
revoke execute on function public.redeem_points(uuid, uuid, integer, jsonb) from public, anon, authenticated;
revoke execute on function public.enqueue_notification(uuid, public.notification_channel, text, text, text, jsonb, public.notification_category) from public, anon, authenticated;
revoke execute on function public.record_referral_diary_day(uuid, date) from public, anon, authenticated;

grant execute on function public.award_points(uuid, public.point_action, text, jsonb) to service_role;
grant execute on function public.perform_wallet_transaction(uuid, bigint, boolean, public.transaction_type, jsonb) to service_role;
grant execute on function public.redeem_points(uuid, uuid, integer, jsonb) to service_role;
grant execute on function public.enqueue_notification(uuid, public.notification_channel, text, text, text, jsonb, public.notification_category) to service_role;
grant execute on function public.record_referral_diary_day(uuid, date) to service_role;

-- ---------- (2) 公開日記 ----------
drop policy if exists diary_entries_select_public on public.emotion_diary_entries;

drop policy if exists diary_entries_select_admin on public.emotion_diary_entries;
create policy diary_entries_select_admin on public.emotion_diary_entries
  for select to authenticated
  using (
    exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
  );

drop policy if exists diary_feelings_access on public.emotion_diary_entry_feelings;
create policy diary_feelings_access on public.emotion_diary_entry_feelings
  for select
  using (
    exists (
      select 1 from public.emotion_diary_entries e
      where e.id = emotion_diary_entry_feelings.entry_id and auth.uid() = e.user_id
    )
    or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
  );

drop policy if exists diary_comments_select on public.emotion_diary_comments;
create policy diary_comments_select on public.emotion_diary_comments
  for select
  using (
    exists (
      select 1 from public.emotion_diary_entries e
      where e.id = emotion_diary_comments.entry_id and auth.uid() = e.user_id
    )
    or (commenter_user_id is not null and auth.uid() = commenter_user_id)
    or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
  );

drop policy if exists diary_reactions_select on public.emotion_diary_reactions;
create policy diary_reactions_select on public.emotion_diary_reactions
  for select
  using (
    exists (
      select 1 from public.emotion_diary_entries e
      where e.id = emotion_diary_reactions.entry_id and auth.uid() = e.user_id
    )
    or auth.uid() = user_id
    or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin')
  );

alter view public.emotion_diary_public_feed set (security_invoker = on);
revoke all on public.emotion_diary_public_feed from anon, authenticated;
