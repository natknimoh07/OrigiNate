-- OrigiNate version one: English.
-- Every row belongs to one account, and row level security keeps accounts apart.
-- `area` lets social skills, character and finance reuse the same tables later.

create table public.areas (
  id text primary key,
  name text not null,
  position int not null default 0
);

insert into public.areas (id, name, position) values ('english', 'English', 0);

-- Things you usually say, with the better wordings that came back.
create table public.rewordings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  area text not null default 'english' references public.areas (id),
  original text not null check (char_length(original) between 1 and 2000),
  situation text not null default '' check (char_length(situation) <= 300),
  result jsonb not null,
  created_at timestamptz not null default now()
);
create index rewordings_recent on public.rewordings (user_id, created_at desc);

-- Speaking reps: what you said and the feedback on it. No audio is stored.
create table public.reps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  area text not null default 'english' references public.areas (id),
  prompt text not null check (char_length(prompt) <= 500),
  transcript text not null check (char_length(transcript) between 1 and 6000),
  seconds int check (seconds between 1 and 600),
  feedback jsonb not null,
  created_at timestamptz not null default now()
);
create index reps_recent on public.reps (user_id, created_at desc);

-- The phrase bank. `stage` and `due_at` drive the review schedule.
create table public.phrases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  area text not null default 'english' references public.areas (id),
  phrase text not null check (char_length(phrase) between 1 and 300),
  meaning text not null default '' check (char_length(meaning) <= 600),
  example text not null default '' check (char_length(example) <= 600),
  replaces text not null default '' check (char_length(replaces) <= 300),
  stage int not null default 0 check (stage between 0 and 6),
  due_at timestamptz not null default now(),
  times_used int not null default 0 check (times_used >= 0),
  created_at timestamptz not null default now()
);
create unique index phrases_no_duplicates on public.phrases (user_id, area, lower(phrase));
create index phrases_due on public.phrases (user_id, due_at);

-- One row per account per day, so a bug or a stranger can't run up the Claude bill.
create table public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  requests int not null default 0,
  primary key (user_id, day)
);

alter table public.areas enable row level security;
alter table public.rewordings enable row level security;
alter table public.reps enable row level security;
alter table public.phrases enable row level security;
alter table public.ai_usage enable row level security;

create policy "Signed-in accounts read areas" on public.areas
  for select to authenticated using (true);

create policy "Own rewordings" on public.rewordings
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Own reps" on public.reps
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Own phrases" on public.phrases
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Read own usage" on public.ai_usage
  for select to authenticated using ((select auth.uid()) = user_id);

-- Supabase no longer exposes new tables to its API by default, so grant exactly what the app uses.
revoke all on public.areas, public.rewordings, public.reps, public.phrases, public.ai_usage
  from anon, authenticated;
grant select on public.areas, public.ai_usage to authenticated;
grant select, insert, delete on public.rewordings, public.reps to authenticated;
grant select, insert, update, delete on public.phrases to authenticated;

-- Counts one AI request for the caller and returns false once `daily_limit` is reached.
-- Accounts can't write ai_usage directly, so the count can only go up.
create function public.claim_ai_request(daily_limit int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
begin
  if caller is null or daily_limit < 1 then
    return false;
  end if;

  insert into public.ai_usage as u (user_id, day, requests)
  values (caller, (now() at time zone 'utc')::date, 1)
  on conflict (user_id, day) do update
    set requests = u.requests + 1
    where u.requests < daily_limit;

  return found;
end;
$$;

revoke execute on function public.claim_ai_request(int) from public, anon;
grant execute on function public.claim_ai_request(int) to authenticated;
