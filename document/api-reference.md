# API リファレンス

**Base URL**
- ローカル: `http://localhost:3000`
- 本番: `https://cocomi-backend.vercel.app`

---

## 認証

バックエンドAPIは Supabase JWT を `Authorization` ヘッダーで受け取る。

```
Authorization: Bearer <supabase_access_token>
```

匿名ユーザー・未認証の場合は Authorization ヘッダーなしで送信可（一部エンドポイントのみ）。

---

## POST /api/chat

AI と会話する。SSE（Server-Sent Events）ストリーミングで応答を返す。

### リクエスト

```typescript
Content-Type: application/json

{
  sessionId: string;       // UUID（クライアント側で生成）
  messages: {
    role: "user" | "assistant";
    content: string;
  }[];
  userId?: string;         // 未認証時は省略
  nickname: string;        // オンボーディングで入力したニックネーム
  concerns: string[];      // 悩みID配列 例: ["work", "anxiety"]
  isFirstMessage: boolean; // 最初のメッセージかどうか
}
```

**concerns の選択肢**

| ID | ラベル |
|---|---|
| `work` | 仕事・職場 |
| `relationships` | 人間関係 |
| `career` | キャリア・将来 |
| `study` | 学校・勉強 |
| `family` | 家族・育児 |
| `loneliness` | 孤独・孤立感 |
| `selfesteem` | 自己肯定感 |
| `anxiety` | 不安・焦り |
| `sleep` | 睡眠・生活リズム |
| `sns` | SNS疲れ |
| `money` | お金・経済的不安 |
| `other` | その他 |

### レスポンス

```
Content-Type: text/event-stream

data: {"type":"crisis","detected":true,"severity":"tier1"}
data: {"type":"text","delta":"こん"}
data: {"type":"text","delta":"にちは。"}
data: {"type":"done","sessionId":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"}
```

**SSE イベント型**

| type | フィールド | 説明 |
|---|---|---|
| `crisis` | `detected: boolean`, `severity: "tier1"\|"tier2"` | 危機キーワード検出時に最初に送信 |
| `text` | `delta: string` | AI 応答テキストの差分（逐次送信） |
| `done` | `sessionId: string` | ストリーミング完了 |
| `error` | `message: string` | エラー発生時 |

### エラーレスポンス

| ステータス | 説明 |
|---|---|
| `400` | JSON パース失敗 |
| `422` | バリデーションエラー（zodスキーマ） |

### curl サンプル

```bash
curl -N -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "00000000-0000-0000-0000-000000000001",
    "messages": [{"role": "user", "content": "最近仕事がつらいです"}],
    "nickname": "たろう",
    "concerns": ["work"],
    "isFirstMessage": false
  }'
```

---

## GET /api/users/profile

認証済みユーザーのプロフィールを取得する。

### リクエスト

```
Authorization: Bearer <access_token>
```

### レスポンス

```json
{
  "id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "display_name": "たろう",
  "age_range": "20s",
  "concerns": ["work", "anxiety"],
  "created_at": "2026-03-23T00:00:00.000Z",
  "updated_at": "2026-03-23T00:00:00.000Z"
}
```

### エラー

| ステータス | 説明 |
|---|---|
| `401` | Authorization ヘッダーなし |
| `404` | プロフィール未作成 |

---

## POST /api/users/profile

プロフィールを作成・更新する（upsert）。

### リクエスト

```json
{
  "display_name": "たろう",
  "concerns": ["work", "anxiety"],
  "age_range": "20s"
}
```

**バリデーション**
- `display_name`: 1〜20文字、必須
- `concerns`: 文字列配列、必須
- `age_range`: `"10s"` / `"20s"` / `"30s"` / `"other"`、任意

### レスポンス

`201 Created`

```json
{
  "id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "display_name": "たろう",
  "age_range": "20s",
  "concerns": ["work", "anxiety"],
  "created_at": "2026-03-23T00:00:00.000Z",
  "updated_at": "2026-03-23T00:00:00.000Z"
}
```

---

## 危機検出ロジック仕様

`POST /api/chat` のサーバーサイドで実行される（クライアント不可）。

| Tier | 判定 | SSE送信 | プロンプト変更 |
|---|---|---|---|
| **Tier 1** | 自殺念慮・自傷の直接的表現（死にたい等） | `crisis: true` | 危機介入オーバーライド適用 |
| **Tier 2** | 強い間接的表現（生きていたくない等） | `crisis: true` | 危機介入オーバーライド適用 |
| **Tier 3** | 強い苦痛表現（つらくて仕方がない等） | 送信なし | プロンプト変更なし |

Tier 1/2 検出時、クライアントは `CrisisCard` コンポーネントをチャット内にインライン表示する。

---

## レート制限（実装予定 - Sprint 2）

| ユーザー種別 | /api/chat 呼び出し上限 |
|---|---|
| 無料ユーザー | 50回/日（5セッション × 10往復） |
| プレミアムユーザー | 無制限（1セッション20往復まで） |
