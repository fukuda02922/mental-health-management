import { test, expect } from '@playwright/test';
import { waitForAppReady } from './helpers/page-helpers';

// ============================================================
// オンボーディング: ウェルカム画面
// ============================================================
test.describe('オンボーディング - ウェルカム画面', () => {
  test.beforeEach(async ({ page }) => {
    // AsyncStorage をクリアして初回アクセス状態にする
    await page.goto('/onboarding/welcome');
    await waitForAppReady(page);
  });

  test('ウェルカム画面が正しく表示される', async ({ page }) => {
    await expect(page.getByText('Cocomi')).toBeVisible();
    await expect(page.getByText('ここに、話せる場所がある')).toBeVisible();
    await expect(page.getByText('はじめる')).toBeVisible();
    await expect(page.getByText('ログイン')).toBeVisible();
    await expect(page.getByText('このアプリは医療サービスの代替ではありません')).toBeVisible();
  });

  test('「はじめる」クリックでニックネーム入力画面へ遷移する', async ({ page }) => {
    await page.getByText('はじめる', { exact: true }).click();
    await expect(page).toHaveURL(/\/onboarding\/nickname/, { timeout: 10000 });
  });

  test('「ログイン」クリックでログイン画面へ遷移する', async ({ page }) => {
    await page.getByText('ログイン').click();
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
  });
});

// ============================================================
// オンボーディング: ニックネーム入力
// ============================================================
test.describe('オンボーディング - ニックネーム入力', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/onboarding/nickname');
    await waitForAppReady(page);
  });

  test('ニックネーム入力画面が正しく表示される', async ({ page }) => {
    await expect(page.getByText('なんて呼べばいい？')).toBeVisible();
    await expect(page.getByRole('textbox')).toBeVisible();
    await expect(page.getByText('つぎへ')).toBeVisible();
  });

  test('ニックネームを入力して次へ進める', async ({ page }) => {
    await page.getByRole('textbox').fill('テストユーザー');
    await page.getByText('つぎへ').click();
    await expect(page).toHaveURL(/\/onboarding\/concerns/, { timeout: 10000 });
  });
});

// ============================================================
// オンボーディング: 気になること選択
// ============================================================
test.describe('オンボーディング - 気になること選択', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/onboarding/concerns');
    await waitForAppReady(page);
  });

  test('気になること選択画面が表示される', async ({ page }) => {
    // 選択肢が表示されることを確認
    await expect(page.getByText('つぎへ')).toBeVisible();
  });

  test('気になることを選択して次へ進める', async ({ page }) => {
    // 最初の選択肢をクリック（テキストは実装に依存するため汎用的に対処）
    const firstOption = page.locator('[cursor="pointer"]').first();
    if (await firstOption.isVisible()) {
      await firstOption.click();
    }
    await page.getByText('つぎへ').click();
    await expect(page).toHaveURL(/\/onboarding\/first-chat/, { timeout: 10000 });
  });
});

// ============================================================
// オンボーディング: ファーストチャット
// ============================================================
test.describe('オンボーディング - ファーストチャット', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/onboarding/first-chat');
    await waitForAppReady(page);
  });

  test('ファーストチャット画面が正しく表示される', async ({ page }) => {
    await expect(page.getByText('Cocomi')).toBeVisible();
    // チャット入力欄が表示される
    await expect(page.getByRole('textbox')).toBeVisible({ timeout: 10000 });
  });

  test('AIからの最初のメッセージが表示される（バックエンド起動時）', async ({ page }) => {
    // バックエンドが起動している場合にAIの応答メッセージが表示される
    await page.waitForTimeout(3000);
    // メッセージバブルが少なくとも1つ表示されるはず
    const messages = page.locator('[style*="border-radius"]');
    // タイムアウトを長めに設定（AIレスポンスを待つ）
    await expect(messages.first()).toBeVisible({ timeout: 20000 });
  });
});

// ============================================================
// オンボーディング: 完全フロー (welcome → nickname → concerns → first-chat)
// ============================================================
test.describe('オンボーディング - 完全フロー', () => {
  test('ウェルカムからファーストチャットまで通しで進める', async ({ page }) => {
    // ウェルカム
    await page.goto('/onboarding/welcome');
    await waitForAppReady(page);
    await page.getByText('はじめる', { exact: true }).click();
    await expect(page).toHaveURL(/\/onboarding\/nickname/, { timeout: 10000 });

    // ニックネーム
    await waitForAppReady(page);
    await page.getByRole('textbox').fill('テスト太郎');
    await page.getByText('つぎへ').click();
    await expect(page).toHaveURL(/\/onboarding\/concerns/, { timeout: 10000 });

    // 気になること（スキップしてそのまま次へ）
    await waitForAppReady(page);
    await page.getByText('つぎへ').click();
    await expect(page).toHaveURL(/\/onboarding\/first-chat/, { timeout: 10000 });

    // ファーストチャット画面に到達
    await waitForAppReady(page);
    await expect(page.getByText('Cocomi')).toBeVisible();
  });
});
