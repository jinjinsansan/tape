-- profiles の role を、ログインした本人が自分で書き換えられた穴を塞ぐ。
-- （profiles は本人が自分の行を UPDATE / INSERT でき、role の列も含まれていたため、
--   誰でも自分を admin にできた。）
--
-- anon / authenticated（＝ブラウザや anon キーから）の書き込みでは role を変えさせない。
--   UPDATE: role は元の値のまま（ほかの列の更新はそのまま通す）
--   INSERT: role は既定の 'member' にする
-- service role（サーバー・管理画面の権限変更）と、DB を直接さわる管理者は今までどおり変えられる。

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if coalesce(auth.role(), '') in ('anon', 'authenticated') then
    if tg_op = 'UPDATE' then
      new.role := old.role;
    else
      new.role := 'member';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
  before insert or update on public.profiles
  for each row execute function public.protect_profile_role();
