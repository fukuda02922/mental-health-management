-- 認証機能追加に伴うスキーマ変更

-- セッションの匿名IDカラム（匿名チャット → 実アカウントへの移行用）
ALTER TABLE public.sessions
  ADD COLUMN IF NOT EXISTS anonymous_session_id uuid;

-- プロフィールに認証プロバイダーカラムを追加（google, apple, emailなど）
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS auth_provider text;
