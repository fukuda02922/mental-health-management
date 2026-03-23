# デプロイガイド

## 概要

| フェーズ | バックエンド | フロントエンド |
|---|---|---|
| **現在 (MVP)** | Vercel (自動デプロイ) | EAS Build → App Store |
| **将来 (スケール)** | AWS ECS Fargate | 同左 |

---

## Part 1: Vercel デプロイ（現在）

### 1-1. Vercel プロジェクト作成

```bash
cd backend
npx vercel login
npx vercel
# ? Set up and deploy → Y
# ? Which scope → 個人アカウント選択
# ? Link to existing project? → N
# ? Project name → cocomi-backend
# ? Directory → ./  (backend ディレクトリ内で実行しているので)
```

### 1-2. 環境変数設定（Vercel UI）

Vercel ダッシュボード → Project → **Settings > Environment Variables** で以下を追加:

| 変数名 | 値 | 環境 |
|---|---|---|
| `ANTHROPIC_API_KEY` | sk-ant-... | Production / Preview |
| `SUPABASE_URL` | https://xxx.supabase.co | Production / Preview |
| `SUPABASE_SERVICE_ROLE_KEY` | eyJ... | Production / Preview |

### 1-3. GitHub Actions Secrets 設定

GitHub リポジトリ → **Settings > Secrets and variables > Actions** で追加:

```
VERCEL_TOKEN      → Vercel: Account Settings > Tokens > Create Token
VERCEL_ORG_ID     → Vercel: Account Settings > General > Your ID
VERCEL_PROJECT_ID → Vercel: Project Settings > General > Project ID
```

### 1-4. 自動デプロイの確認

```bash
# backend/ 以下を変更して push
git add backend/
git commit -m "deploy: update API"
git push origin main

# GitHub Actions タブでデプロイ状況を確認
# 約1〜2分で本番反映
```

### 1-5. デプロイ後の確認

```bash
# ヘルスチェック
curl https://cocomi-backend.vercel.app/api/users/profile
# → {"error":"Unauthorized"} が返れば正常
```

---

## Part 2: AWS ECS デプロイ（将来の移行）

> **移行タイミングの目安**: 月間アクティブユーザー 5,000人超 または Vercel Pro の制限に達したとき

### 2-1. 前提リソースの準備

```bash
# AWS CLI インストール・設定
aws configure
# AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, region=ap-northeast-1 を入力
```

### 2-2. ECR リポジトリ作成

```bash
aws ecr create-repository \
  --repository-name cocomi-backend \
  --region ap-northeast-1

# 出力の repositoryUri を控える
# 例: 123456789012.dkr.ecr.ap-northeast-1.amazonaws.com/cocomi-backend
```

### 2-3. ECS クラスター・サービス作成

```bash
# クラスター作成
aws ecs create-cluster --cluster-name cocomi-cluster

# タスク定義 (task-definition.json) を作成
# 環境変数に ANTHROPIC_API_KEY 等を設定
# → AWS Secrets Manager 経由を推奨
```

タスク定義の環境変数設定例:
```json
{
  "secrets": [
    {
      "name": "ANTHROPIC_API_KEY",
      "valueFrom": "arn:aws:secretsmanager:ap-northeast-1:xxx:secret:cocomi/anthropic-key"
    }
  ]
}
```

### 2-4. GitHub Actions の切り替え

`.github/workflows/deploy-aws.yml` の `on:` セクションを更新:

```yaml
# deploy-aws.yml の on: を変更
on:
  push:
    branches: [main]
    paths: ["backend/**"]

# deploy-vercel.yml の on: をコメントアウト
```

GitHub Secrets に追加:

```
AWS_ACCESS_KEY_ID      → IAM ユーザーのアクセスキー
AWS_SECRET_ACCESS_KEY  → IAM ユーザーのシークレットキー
```

### 2-5. 移行後の確認

```bash
# ALB のDNS名でヘルスチェック
curl http://cocomi-alb-xxx.ap-northeast-1.elb.amazonaws.com/api/users/profile
```

---

## Part 3: Expo アプリ配信

### 3-1. EAS Build セットアップ（初回のみ）

```bash
cd app
npm install -g eas-cli
eas login
eas build:configure
```

### 3-2. eas.json 作成

```bash
cd app
cat > eas.json << 'EOF'
{
  "cli": { "version": ">= 5.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {}
  }
}
EOF
```

### 3-3. 本番ビルド

```bash
# iOS + Android 両方ビルド（約20〜40分）
eas build --platform all --profile production

# ビルド完了後、ストアに提出
eas submit --platform ios
eas submit --platform android
```

### 3-4. OTA アップデート（ストア審査なしで配信）

```bash
# JS バンドルのみ変更した場合（ネイティブコード変更なし）
eas update --branch production --message "fix: チャット画面のバグ修正"

# インストール済みアプリに次回起動時に自動適用される
```

> **OTA でできること**: JSコード変更、画像変更、テキスト変更
> **OTA でできないこと**: ネイティブモジュール追加、app.json の変更

---

## Part 4: Supabase 本番設定

### 4-1. Row Level Security の確認

```sql
-- Supabase SQL エディタで実行
-- RLSが有効か確認
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public';
-- rowsecurity が全テーブルで true であること
```

### 4-2. Anonymous Auth の有効化

```
Supabase ダッシュボード
→ Authentication > Settings
→ "Allow anonymous sign-ins" をON
```

### 4-3. バックアップ設定

```
Supabase ダッシュボード
→ Project Settings > Database
→ "Point in Time Recovery" を有効化（Proプランで利用可）
```

---

## Part 5: 環境別 URL 管理

| 環境 | バックエンドURL | Expo設定 |
|---|---|---|
| ローカル開発 | `http://localhost:3000` | `.env` の `EXPO_PUBLIC_BACKEND_URL` |
| Vercel本番 | `https://cocomi-backend.vercel.app` | `app.json` の `extra.backendUrl` |
| AWS本番 | `https://api.cocomi.app` | 同上 |

```bash
# app.json の extra を更新
{
  "extra": {
    "backendUrl": "https://cocomi-backend.vercel.app"
  }
}
```
