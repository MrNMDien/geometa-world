-- GeoMeta World — Supabase schema
-- Chay 1 lan trong Supabase Dashboard → SQL Editor → New query → dan toan bo file → Run.
-- Chay lai an toan (if not exists / or replace).
--
-- Nguoi hoc khong co tai khoan: nhap ten, trinh duyet nho. Khoa = ten bo dau, chu thuong (user_key).
-- Bao mat: trinh duyet dung anon key, KHONG doc/ghi thang bang nao (RLS bat, khong co policy);
-- moi thao tac di qua cac ham SECURITY DEFINER ben duoi, chi lam dung viec cua no.

-- ---------- bang ----------
create table if not exists learn_progress (
  user_key  text not null,
  card_id   text not null,
  box       int  not null default 1,          -- hop Leitner 1..5
  due       timestamptz not null default now(),
  seen      int  not null default 0,
  correct   int  not null default 0,
  updated   timestamptz not null default now(),
  primary key (user_key, card_id)
);
create index if not exists learn_progress_due on learn_progress (user_key, due);

create table if not exists learn_results (
  id         bigint generated always as identity primary key,
  user_key   text not null,
  lesson_id  text not null,
  quiz       int  not null default 0,
  quiz_total int  not null default 0,
  sv         int  not null default 0,
  sv_total   int  not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists learn_results_user on learn_results (user_key, created_at);

create table if not exists learn_time (
  id         bigint generated always as identity primary key,
  user_key   text not null,
  name       text not null,
  seconds    int  not null,
  kind       text not null,                    -- 'bài' | 'ôn'
  lesson_id  text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists learn_time_user on learn_time (user_key, created_at);

create table if not exists card_edits (          -- sua tay anh/chu cua the (ghi de len giao trinh)
  card_id    text primary key,
  images     jsonb,                              -- [{u, m}] cung dang voi giao trinh
  text       text,
  updated_by text,
  updated    timestamptz not null default now()
);

alter table learn_progress enable row level security;
alter table learn_results  enable row level security;
alter table learn_time     enable row level security;
alter table card_edits     enable row level security;
drop policy if exists "doc sua tay" on card_edits;
create policy "doc sua tay" on card_edits for select to anon, authenticated using (true);

-- ---------- tien ich ----------
-- khoa = ten bo dau + chu thuong, giong boDau() cua ban Apps Script cu (de du lieu chuyen sang khop)
create extension if not exists unaccent with schema extensions;
create or replace function gm_key(p_user text) returns text
language sql stable as $$
  select left(regexp_replace(lower(extensions.unaccent(trim(coalesce(p_user, '')))), '\s+', ' ', 'g'), 40)
$$;

-- Leitner: 'thuộc' len 1 hop · 'lơ mơ' giu · 'chưa' ve hop 1 · 'bài' (hoc xong bai, tra loi dung) it nhat hop 2
create or replace function gm_rate(p_key text, p_card text, p_res text) returns void
language plpgsql security definer set search_path = public as $$
declare
  lich int[] := array[0, 1, 3, 7, 16, 35];     -- so ngay cho on lai, index = hop (1-based: lich[box+1])
  b int; s int; c int;
begin
  select box, seen, correct into b, s, c from learn_progress where user_key = p_key and card_id = p_card;
  b := coalesce(b, 1); s := coalesce(s, 0); c := coalesce(c, 0);
  if p_res = 'thuộc' then b := least(b + 1, 5); c := c + 1;
  elsif p_res = 'chưa' then b := 1;
  elsif p_res = 'bài' then b := greatest(b, 2); c := c + 1;
  end if;
  s := s + 1;
  insert into learn_progress (user_key, card_id, box, due, seen, correct, updated)
  values (p_key, p_card, b, now() + make_interval(days => lich[b + 1]), s, c, now())
  on conflict (user_key, card_id) do update
    set box = excluded.box, due = excluded.due, seen = excluded.seen, correct = excluded.correct, updated = now();
end $$;

create or replace function gm_log_time(p_key text, p_name text, p_seconds int, p_kind text, p_lesson text) returns void
language plpgsql security definer set search_path = public as $$
declare cap int := case when p_kind = 'bài' then 1800 else 180 end;   -- chan so ao khi quen tab mo
begin
  if coalesce(p_seconds, 0) < 3 then return; end if;
  insert into learn_time (user_key, name, seconds, kind, lesson_id)
  values (p_key, left(trim(p_name), 40), least(p_seconds, cap), p_kind, coalesce(p_lesson, ''));
end $$;

-- chuoi ngay hoc lien tiep (gio Viet Nam, tinh ca ngay chi on the); hom nay chua hoc thi tinh den hom qua.
-- Ngay xep giam dan, danh so 0,1,2...: con lien tiep khi (moc - ngay) = so thu tu.
create or replace function gm_streak(p_key text) returns jsonb
language sql stable security definer set search_path = public as $$
  with d as (
    select distinct (created_at at time zone 'Asia/Ho_Chi_Minh')::date as d from learn_results where user_key = p_key
    union
    select distinct (created_at at time zone 'Asia/Ho_Chi_Minh')::date from learn_time where user_key = p_key
  ), t as (
    select (now() at time zone 'Asia/Ho_Chi_Minh')::date as today
  ), s as (
    select exists (select 1 from d where d.d = t.today) as has_today,
           case when exists (select 1 from d where d.d = t.today) then t.today else t.today - 1 end as start
    from t
  ), g as (
    select (s.start - d.d) as off, row_number() over (order by d.d desc) - 1 as rn
    from d, s where d.d <= s.start
  )
  select jsonb_build_object('days', (select count(*) from g where off = rn), 'today', (select has_today from s))
$$;

-- ---------- ham trinh duyet goi ----------

-- Trang thai nguoi hoc luc mo app: diem cao nhat tung bai, so the den han, chuoi ngay
create or replace function get_user_state(p_user text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare k text := gm_key(p_user); res jsonb;
begin
  select coalesce(jsonb_object_agg(lesson_id, jsonb_build_object('pct', pct, 'quiz', quiz, 'quiz_total', quiz_total, 'sv', sv, 'sv_total', sv_total)), '{}')
    into res
  from (
    select distinct on (lesson_id) lesson_id, quiz, quiz_total, sv, sv_total,
      round(100.0 * (quiz + sv) / greatest(1, quiz_total + sv_total))::int as pct
    from learn_results where user_key = k
    order by lesson_id, (quiz + sv)::float / greatest(1, quiz_total + sv_total) desc
  ) t;
  return jsonb_build_object(
    'results', res,
    'dueCount', (select count(*) from learn_progress where user_key = k and due <= now()),
    'streak', gm_streak(k));
end $$;

-- Luu 1 bai: ket qua + day the vao lich on (sai → hop 1, con lai → it nhat hop 2) + thoi gian hoc
create or replace function save_lesson_result(
  p_user text, p_lesson text, p_quiz int, p_quiz_total int, p_sv int, p_sv_total int,
  p_cards text[], p_wrong text[], p_seconds int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare k text := gm_key(p_user); c text;
begin
  if k = '' then raise exception 'Chưa nhập tên người học.'; end if;
  if coalesce(array_length(p_cards, 1), 0) > 60 then raise exception 'Bài quá nhiều thẻ.'; end if;
  insert into learn_results (user_key, lesson_id, quiz, quiz_total, sv, sv_total)
  values (k, left(p_lesson, 80), greatest(p_quiz, 0), greatest(p_quiz_total, 0), greatest(p_sv, 0), greatest(p_sv_total, 0));
  perform gm_log_time(k, p_user, p_seconds, 'bài', p_lesson);
  foreach c in array coalesce(p_cards, '{}') loop
    perform gm_rate(k, c, case when c = any(coalesce(p_wrong, '{}')) then 'chưa' else 'bài' end);
  end loop;
  return get_user_state(p_user);
end $$;

-- Tu cham 1 the o tab On tap
create or replace function rate_card(p_user text, p_card text, p_result text, p_seconds int) returns void
language plpgsql security definer set search_path = public as $$
declare k text := gm_key(p_user);
begin
  if k = '' then raise exception 'Chưa nhập tên người học.'; end if;
  if p_result not in ('thuộc', 'lơ mơ', 'chưa') then raise exception 'Kết quả không hợp lệ.'; end if;
  perform gm_rate(k, p_card, p_result);
  perform gm_log_time(k, p_user, p_seconds, 'ôn', '');
end $$;

-- The den han on (toi da 20), hop thap truoc
create or replace function get_due(p_user text) returns table (card_id text, box int)
language sql stable security definer set search_path = public as $$
  select card_id, box from learn_progress
  where user_key = gm_key(p_user) and due <= now()
  order by box, due limit 20
$$;

-- Bang xep hang: moi nguoi 1 dong; "tuan" = 7 ngay gan nhat
create or replace function get_leaderboard(p_user text) returns jsonb
language sql stable security definer set search_path = public as $$
  with keys as (
    select user_key from learn_results union select user_key from learn_time
  ), r as (
    select user_key,
      count(distinct lesson_id) as lessons,
      count(distinct lesson_id) filter (where created_at >= now() - interval '7 days') as lessons7,
      round(100 * avg((quiz + sv)::float / nullif(quiz_total + sv_total, 0)))::int as avg
    from learn_results group by user_key
  ), t as (
    select user_key, sum(seconds) as seconds,
      coalesce(sum(seconds) filter (where created_at >= now() - interval '7 days'), 0) as seconds7,
      (array_agg(name order by created_at desc))[1] as name
    from learn_time group by user_key
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'name', coalesce(t.name, k.user_key),
    'me', k.user_key = gm_key(p_user),
    'lessons', coalesce(r.lessons, 0), 'lessons7', coalesce(r.lessons7, 0),
    'seconds', coalesce(t.seconds, 0), 'seconds7', coalesce(t.seconds7, 0),
    'avg', coalesce(r.avg, 0),
    'streak', (gm_streak(k.user_key) ->> 'days')::int
  )), '[]')
  from keys k left join r using (user_key) left join t using (user_key)
$$;

-- chi cho trinh duyet goi 5 ham tren; ham noi bo (gm_*) khong mo
revoke all on function gm_rate(text, text, text), gm_log_time(text, text, int, text, text), gm_streak(text) from public, anon, authenticated;
grant execute on function get_user_state(text), save_lesson_result(text, text, int, int, int, int, text[], text[], int),
  rate_card(text, text, text, int), get_due(text), get_leaderboard(text) to anon, authenticated;
