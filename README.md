# Cocomi（ここみ）

AIメンタルヘルスパートナーアプリ。日本の10〜30代の「相談したいが相談できない」層に寄り添う。

## ドキュメント一覧

| ドキュメント | 説明 |
|---|---|
| [アーキテクチャ図](document/architecture.drawio) | システム全体構成図 |
| [DBスキーマ図](document/db-schema.drawio) | データベース設計 |
| [デプロイフロー図](document/deploy-flow.drawio) | CI/CDパイプライン |
| [ユーザーフロー図](document/user-flow.drawio) | オンボーディング〜チャットの画面遷移 |
| [開発セットアップガイド](document/setup-guide.md) | ローカル開発環境の構築手順 |
| [デプロイガイド](document/deployment-guide.md) | Vercel / AWS へのデプロイ手順 |
| [APIリファレンス](document/api-reference.md) | バックエンドAPI仕様 |
| [MVP実装計画](document/minimum_plan.md) | Sprint計画・技術スタック選定根拠 |

## 技術スタック

```
[Expo App (iOS + Android)]
        |
   HTTPS / SSE
        |
[Vercel Edge Network]
        |
[Next.js API Routes]
   /        \        \
[Supabase]  [Claude]  [RevenueCat]
(DB+Auth)   (AI API)  (決済)
```

| レイヤー | 技術 | 備考 |
|---|---|---|
| モバイル | Expo (React Native) | expo-router, TypeScript |
| バックエンド | Next.js 15 App Router | Vercel / AWS ECS |
| データベース | Supabase (PostgreSQL) | RLS有効 |
| 認証 | Supabase Auth | 匿名認証対応 |
| AI | Claude API (Sonnet) | SSEストリーミング |
| 決済 | RevenueCat | ¥980/月プレミアム |

## クイックスタート

```bash
# 1. 環境変数設定
cp .env.example .env
# .env を編集してSupabase/AnthropicのAPIキーを設定

# 2. バックエンド起動
cd backend && npm run dev

# 3. Expoアプリ起動（別ターミナル）
cd app && npm start
```

詳細は [開発セットアップガイド](document/setup-guide.md) を参照。

## プロジェクト構成

```
/mental-health-management
├── app/                    # Expo React Native
│   ├── app/                # expo-router 画面
│   │   ├── onboarding/     # オンボーディング4画面
│   │   ├── (auth)/         # 認証
│   │   └── (main)/chat/    # メインチャット
│   ├── components/         # UIコンポーネント
│   ├── constants/          # カラー・定数
│   ├── hooks/              # カスタムフック
│   ├── lib/                # Supabase/APIクライアント
│   └── store/              # Zustand状態管理
├── backend/                # Next.js API
│   ├── app/api/            # APIルート
│   └── lib/
│       ├── ai/             # Claude APIクライアント・プロンプト
│       └── crisis/         # 危機検出ロジック
├── supabase/migrations/    # DBマイグレーション
├── document/               # 設計ドキュメント・図
└── .github/workflows/      # CI/CDパイプライン
```
