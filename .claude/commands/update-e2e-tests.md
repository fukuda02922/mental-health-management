# E2E シナリオテスト更新スキル

新機能の実装後やルート・画面の変更後に E2E テストを最新状態に保つ。

## 実行手順

### 1. 変更内容の把握

以下を確認する：
- 新しく追加された画面・ルート（`app/app/` 配下）
- 削除・変更された画面・ルート
- 新しい認証フロー・バリデーション
- 新しい API エンドポイント（`backend/app/api/` 配下）
- UI テキストの変更（ボタンラベル、エラーメッセージ等）

### 2. 既存テストの確認

`e2e/tests/` 配下の各ファイルを読み、カバーできていないシナリオを洗い出す：

```
e2e/tests/
  auth.spec.ts        — ログイン・新規登録・パスワードリセット
  onboarding.spec.ts  — オンボーディングフロー
  chat.spec.ts        — チャット機能・認証ガード
```

### 3. テスト追加・修正の判断基準

以下のいずれかに該当する場合はテストを追加・修正する：

| 変更の種類 | 対応 |
|---|---|
| 新しい画面追加 | 新しい `*.spec.ts` または既存ファイルに `test.describe` 追加 |
| ルート変更 | `toHaveURL` のアサーション更新 |
| UI テキスト変更 | `getByText()` のセレクタ更新 |
| エラーメッセージ追加 | 失敗系テスト追加 |
| 認証ルール変更 | 認証ガードテスト更新 |
| 新しいフォームバリデーション | 空欄・不正値のテスト追加 |
| 新しい OAuth プロバイダー | ボタンクリック → リダイレクトのテスト追加 |

### 4. テスト記述のルール

```typescript
// ファイル命名: <機能名>.spec.ts
// describe 命名: '機能 - サブ機能' (日本語)
// test 命名: '〇〇すると△△される' (日本語、主語・条件・結果を明示)

test.describe('新機能 - 基本操作', () => {
  test('ボタンをクリックすると画面が遷移する', async ({ page }) => {
    await page.goto('/new-feature');
    await waitForAppReady(page);
    await page.getByText('ボタン').click();
    await expect(page).toHaveURL(/\/next-screen/);
  });
});
```

### 5. 認証が必要なテストの処理

```typescript
// 環境変数チェックでスキップ
test.skip(!TEST_EMAIL || !TEST_PASSWORD, 'TEST_EMAIL / TEST_PASSWORD が未設定のためスキップ');

// loginAs ヘルパーを使用
import { loginAs } from './helpers/page-helpers';
await loginAs(page, TEST_EMAIL, TEST_PASSWORD);
```

### 6. テスト実行確認

```bash
cd e2e
npm test                    # 全テスト実行
npm test -- auth.spec.ts    # 特定ファイルのみ
npm run test:headed          # ブラウザ表示あり
```

## シナリオ一覧（最新状態を維持すること）

| シナリオ | ファイル | 状態 |
|---|---|---|
| ログイン画面表示 | auth.spec.ts | ✅ |
| メール/パスワードログイン成功 | auth.spec.ts | ✅ (要環境変数) |
| パスワード間違いエラー | auth.spec.ts | ✅ |
| 未入力エラー（ログイン） | auth.spec.ts | ✅ |
| Google OAuthログイン開始 | auth.spec.ts | ✅ |
| 新規登録画面表示 | auth.spec.ts | ✅ |
| パスワード不一致エラー | auth.spec.ts | ✅ |
| パスワード8文字未満エラー | auth.spec.ts | ✅ |
| 未入力エラー（新規登録） | auth.spec.ts | ✅ |
| Google OAuth新規登録開始 | auth.spec.ts | ✅ |
| パスワードリセット画面表示 | auth.spec.ts | ✅ |
| オンボーディング ウェルカム画面 | onboarding.spec.ts | ✅ |
| オンボーディング ニックネーム入力 | onboarding.spec.ts | ✅ |
| オンボーディング 気になること選択 | onboarding.spec.ts | ✅ |
| オンボーディング ファーストチャット | onboarding.spec.ts | ✅ |
| オンボーディング 完全フロー | onboarding.spec.ts | ✅ |
| チャット画面表示 | chat.spec.ts | ✅ (要環境変数) |
| メッセージ送信 | chat.spec.ts | ✅ (要環境変数) |
| AI返答受信 | chat.spec.ts | ✅ (要環境変数) |
| 未認証チャットアクセス → リダイレクト | chat.spec.ts | ✅ |
| コールバック画面リダイレクト | chat.spec.ts | ✅ |
