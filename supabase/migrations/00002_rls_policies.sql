-- Row Level Security を全テーブルで有効化
alter table public.profiles enable row level security;
alter table public.sessions enable row level security;
alter table public.messages enable row level security;

-- ===== profiles =====

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- ===== sessions =====

create policy "Users can view own sessions"
  on public.sessions for select
  using (auth.uid() = user_id);

create policy "Users can insert own sessions"
  on public.sessions for insert
  with check (auth.uid() = user_id);

create policy "Users can update own sessions"
  on public.sessions for update
  using (auth.uid() = user_id);

-- ===== messages =====

create policy "Users can view messages in own sessions"
  on public.messages for select
  using (
    exists (
      select 1 from public.sessions s
      where s.id = messages.session_id
        and s.user_id = auth.uid()
    )
  );

create policy "Users can insert messages in own sessions"
  on public.messages for insert
  with check (
    exists (
      select 1 from public.sessions s
      where s.id = messages.session_id
        and s.user_id = auth.uid()
    )
  );

-- NOTE: バックエンド API (Next.js) は SUPABASE_SERVICE_ROLE_KEY を使用するため
--       RLS をバイパスしてすべてのデータに書き込み可能。
--       未認証ユーザーのオンボーディング会話の永続化はバックエンド経由でのみ行う。
