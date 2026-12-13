-- 予約（counselor_bookings）を、利用者本人が直接書き換えられないようにする。
-- 変更前: ポリシー counselor_bookings_client [ALL] (auth.uid() = client_user_id) があり、
--         本人が payment_status を 'paid' に直接書き換えられた。
-- 変更後: 本人は読むだけ（counselor_bookings_owner [SELECT] は残す）。
--         作成・更新はサーバー（service role）だけが行う。アプリの書き込みはすべて service role 経由。
-- 戻し方:
--   create policy counselor_bookings_client on public.counselor_bookings
--     for all using (auth.uid() = client_user_id) with check (auth.uid() = client_user_id);
--   grant insert, update, delete on public.counselor_bookings to anon, authenticated;
--   grant insert, update, delete on public.counselor_booking_payments to anon, authenticated;

drop policy if exists counselor_bookings_client on public.counselor_bookings;
revoke insert, update, delete, truncate on public.counselor_bookings from anon, authenticated;
revoke insert, update, delete, truncate on public.counselor_booking_payments from anon, authenticated;
