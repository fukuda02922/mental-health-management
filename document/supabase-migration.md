# Supabase マイグレーション管理・自動化

## 概要

Supabase CLI を使ってマイグレーション履歴を管理し、GitHub Actions で自動適用する。
`supabase_migrations.schema_migrations` テーブルで適用済みマイグレーションを追跡（Rails と同じ仕組み）。

---

## セットアップ

### 1. Supabase CLI インストール

```bash
brew install supabase/tap/supabase
```

### 2. プロジェクトにリンク

```bash
cd /path/to/mental-health-management

# リモートプロジェクトにリンク
supabase link --project-ref zwwerofsmfqquljapxiq
```

### 3. 未適用マイグレーションを一括適用

```bash
supabase db push
```

### 4. 既存リモート DB のスキーマを取り込む

```bash
supabase db pull
```

---

## マイグレーションファイルの作成

```bash
# タイムスタンプ付きファイルを自動生成
supabase migration new <名前>

# 例
supabase migration new add_user_settings
# → supabase/migrations/20260323000000_add_user_settings.sql が生成される
```

ファイルを編集後、`supabase db push` で適用。

---

## GitHub Actions 自動化

`.github/workflows/supabase-migrate.yml` を作成する。

```yaml
name: Supabase Migrations

on:
  push:
    branches: [main]
    paths:
      - 'supabase/migrations/**'

jobs:
  migrate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: supabase/setup-cli@v1
        with:
          version: latest

      - name: Link Supabase project
        run: supabase link --project-ref ${{ secrets.SUPABASE_PROJECT_REF }}
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}

      - name: Apply migrations
        run: supabase db push
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
```

### GitHub Secrets の設定

| Secret 名 | 値・取得場所 |
|---|---|
| `SUPABASE_ACCESS_TOKEN` | [supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens) でトークン発行 |
| `SUPABASE_PROJECT_REF` | `zwwerofsmfqquljapxiq`（Dashboard の URL から） |

---

## 現在のマイグレーション一覧

| ファイル | 内容 | 適用状況 |
|---|---|---|
| `00001_initial_schema.sql` | profiles / sessions / messages テーブル作成 | 手動適用済み |
| `00002_rls_policies.sql` | Row Level Security ポリシー設定 | 手動適用済み |
| `00003_auth_migration.sql` | `sessions.anonymous_session_id`, `profiles.auth_provider` カラム追加 | 手動適用済み |

---

## TODO

- [ ] `supabase link` でプロジェクトをリンク（要: `brew install supabase/tap/supabase`）
- [x] `.github/workflows/supabase-migrate.yml` を作成
- [ ] GitHub Secrets に `SUPABASE_ACCESS_TOKEN` / `SUPABASE_PROJECT_REF` を設定
- [x] 今後のマイグレーションは `supabase migration new` で作成・管理する（CLAUDE.md に記載済み）
