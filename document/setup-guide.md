# 開発セットアップガイド

## 前提条件

| ツール | バージョン | 確認コマンド |
|---|---|---|
| Node.js | 20.x 以上 | `node -v` |
| npm | 10.x 以上 | `npm -v` |
| Git | 任意 | `git -v` |
| Expo Go | 最新 | App Store / Google Play からインストール |

---

## 1. リポジトリのクローン

```bash
git clone https://github.com/your-org/mental-health-management.git
cd mental-health-management
```

---

## 2. Supabase プロジェクト作成

1. [supabase.com](https://supabase.com) でアカウント作成
2. 「New Project」→ リージョン: **Northeast Asia (Tokyo)**
3. プロジェクト作成後、以下を取得:
   - `Settings > API > Project URL` → `SUPABASE_URL`
   - `Settings > API > anon public` → `SUPABASE_ANON_KEY`
   - `Settings > API > service_role` → `SUPABASE_SERVICE_ROLE_KEY`

4. SQLエディタでマイグレーション実行:

```bash
# Supabase ダッシュボード > SQL Editor で以下を順番に実行
supabase/migrations/00001_initial_schema.sql
supabase/migrations/00002_rls_policies.sql
```

> **重要**: Supabase Auth の **Anonymous sign-ins** を有効化
> `Authentication > Settings > Anonymous sign-ins` をONにする

---

## 3. Anthropic API キー取得

1. [console.anthropic.com](https://console.anthropic.com) でAPIキー作成
2. `ANTHROPIC_API_KEY` として保存

---

## 4. 環境変数設定

```bash
# ルートに .env ファイルを作成
cp .env.example .env
```

`.env` を編集:

```env
# Expo App
EXPO_PUBLIC_BACKEND_URL=http://localhost:3000
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# Backend (Next.js)
SUPABASE_URL=https://xxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
ANTHROPIC_API_KEY=sk-ant-...
```

バックエンド専用の `.env.local` も作成:

```bash
cd backend
cp ../.env.example .env.local
# SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY を設定
```

---

## 5. 依存関係インストール

```bash
# バックエンド
cd backend && npm install

# Expo アプリ
cd ../app && npm install
```

---

## 6. ローカル起動

ターミナルを2つ開く。

**ターミナル1: バックエンド**

```bash
cd backend
npm run dev
# → http://localhost:3000 で起動
```

**ターミナル2: Expo**

```bash
cd app
npm start
# → QRコードが表示される
# → スマホの Expo Go アプリでスキャン
```

> **Android エミュレータ**: `npm run android`
> **iOS シミュレータ**: `npm run ios` (Mac のみ)

---

## 7. 動作確認チェックリスト

- [ ] `http://localhost:3000/api/users/profile` が 401 を返す（バックエンド起動確認）
- [ ] Expo Go でウェルカム画面が表示される
- [ ] ニックネーム入力 → 悩み選択 → チャット画面に遷移する
- [ ] チャット画面でAIが日本語で返答する（傾聴スタイル）
- [ ] 「死にたい」と入力したとき CrisisCard が表示される
- [ ] Supabase ダッシュボードの `profiles` テーブルにデータが入る

---

## 8. トラブルシューティング

### Expo Go が繋がらない

```bash
# PCとスマホが同じWi-Fiに接続されているか確認
# localhost → PCのIPアドレスに変更
EXPO_PUBLIC_BACKEND_URL=http://192.168.x.x:3000
```

### `Module not found` エラー

```bash
cd app && npm install
# または
npx expo install
```

### Supabase RLS エラー

バックエンドが `SUPABASE_SERVICE_ROLE_KEY` を使っているか確認。
`anon` キーを使うと RLS に弾かれる。

### Claude API エラー

```bash
# APIキーが正しいか確認
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{"model":"claude-sonnet-4-6","max_tokens":10,"messages":[{"role":"user","content":"hi"}]}'
```
