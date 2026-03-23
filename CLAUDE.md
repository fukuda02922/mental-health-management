# Cocomi — Claude Code ガイドライン

## プロジェクト概要

メンタルヘルスサポートアプリ「Cocomi」。
- **フロントエンド**: Expo (React Native) — `app/` ディレクトリ
- **バックエンド**: Next.js App Router — `backend/` ディレクトリ
- **DB/Auth**: Supabase (PostgreSQL + Row Level Security)
- **AI**: Claude API (ストリーミングチャット)

---

## E2E テストのルール（必須）

### 新機能実装後は必ず E2E テストを見直す

新しい画面・ルート・フォーム・認証フロー・エラーメッセージを実装した場合、**必ず** 以下を行うこと：

1. `e2e/tests/` 配下の関連ファイルを読んで、カバーできていないシナリオを確認する
2. 新シナリオのテストを追加するか、既存テストを更新する
3. `.claude/commands/update-e2e-tests.md` のシナリオ一覧表を更新する

```
e2e/tests/
  auth.spec.ts        — ログイン・新規登録・パスワードリセット
  onboarding.spec.ts  — オンボーディングフロー
  chat.spec.ts        — チャット機能・認証ガード
```

### テスト対象変更の判断基準

| 変更 | テスト更新の要否 |
|---|---|
| 新しい画面・ルート追加 | **必須** |
| UI テキスト変更（ボタン・エラーメッセージ等） | **必須** |
| 認証フロー変更 | **必須** |
| バリデーションルール追加・変更 | **必須** |
| API エンドポイント追加 | 推奨 |
| スタイルのみの変更 | 不要 |

### テスト実行方法

```bash
cd e2e
npm install          # 初回のみ
npm test             # 全テスト
npm run test:headed  # ブラウザ表示あり（デバッグ用）
```

---

## 開発環境

### サーバー起動

```bash
# フロントエンド (Expo web) — port 8081
cd app && npx expo start --clear

# バックエンド (Next.js) — port 3000
cd backend && npm run dev
```

### Node.js バージョン

`nodenv` を使用。プロジェクトルートで `nodenv local 22.14.0` を設定済み。
Node.js v22+ が必要（`util.parseEnv` を使用するため）。

### 環境変数

- `app/.env.local` — Expo web 用 (`EXPO_PUBLIC_*`)
- `backend/.env.local` — Next.js バックエンド用
- `e2e/.env.test` — E2E テスト用（`.env.test.example` からコピー）

---

## Supabase マイグレーション

マイグレーションファイルは `supabase/migrations/` で管理。
詳細は `document/supabase-migration.md` を参照。

新しいマイグレーションを作成する場合：
```bash
supabase migration new <名前>
supabase db push
```

### ⚠️ 初回セットアップ（手動対応が必要）

以下は開発者が手動で一度だけ行う必要がある：

1. **Supabase CLI インストール**（未インストールの場合）
   ```bash
   brew install supabase/tap/supabase
   ```

2. **プロジェクトにリンク**
   ```bash
   supabase link --project-ref zwwerofsmfqquljapxiq
   ```

3. **GitHub Secrets の設定**（GitHub リポジトリ → Settings → Secrets and variables → Actions）
   - `SUPABASE_ACCESS_TOKEN`: [supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens) で発行
   - `SUPABASE_PROJECT_REF`: `zwwerofsmfqquljapxiq`

   設定後は `supabase/migrations/` へのプッシュで自動マイグレーションが走る（`.github/workflows/supabase-migrate.yml`）。

---

## セキュリティルール

- バックエンドの JWT 検証は必ず `supabase.auth.getUser(token)` を使うこと（手動デコード禁止）
- RLS ポリシーはすべてのテーブルに設定すること
- `sessions` テーブルの `user_id` 更新には `AND user_id IS NULL` ガードを必ず付けること
