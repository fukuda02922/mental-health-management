-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- profiles テーブル（auth.users と 1:1 紐付け）
create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 20),
  age_range    text check (age_range in ('10s', '20s', '30s', 'other')),
  concerns     text[] not null default '{}',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- sessions テーブル
-- user_id は NULL 可（未登録ユーザーのオンボーディング会話を許容）
create table public.sessions (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid references public.profiles(id) on delete cascade,
  mode       text not null default 'listening'
               check (mode in ('listening', 'restructuring', 'coaching')),
  title      text,
  summary    text,
  created_at timestamptz not null default now()
);

-- messages テーブル
create table public.messages (
  id         uuid primary key default uuid_generate_v4(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  role       text not null check (role in ('user', 'assistant')),
  content    text not null,
  created_at timestamptz not null default now()
);

-- インデックス
create index idx_sessions_user_id on public.sessions(user_id);
create index idx_messages_session_id on public.messages(session_id);
create index idx_messages_created_at on public.messages(session_id, created_at);

-- updated_at 自動更新トリガー
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();
