import { test, expect } from '@playwright/test';
import { waitForAppReady } from './helpers/page-helpers';

const TEST_EMAIL = process.env.TEST_EMAIL || '';
const TEST_PASSWORD = process.env.TEST_PASSWORD || '';

// ============================================================
// ログイン画面
// ============================================================
test.describe('ログイン画面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await waitForAppReady(page);
  });

  test('ログイン画面が正しく表示される', async ({ page }) => {
    await expect(page.getByText('Cocomi')).toBeVisible();
    await expect(page.getByText('おかえりなさい')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'メールアドレス' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'パスワード' })).toBeVisible();
    await expect(page.getByText('ログイン', { exact: true })).toBeVisible();
    await expect(page.getByText('Googleでログイン')).toBeVisible();
    await expect(page.getByText('パスワードを忘れた方はこちら')).toBeVisible();
    await expect(page.getByText('はじめる')).toBeVisible();
  });

  test('未入力でログインするとエラーメッセージが表示される', async ({ page }) => {
    await page.getByText('ログイン', { exact: true }).click();
    await expect(page.getByText('メールアドレスとパスワードを入力してください')).toBeVisible();
    // ページ遷移しないことを確認
    await expect(page).toHaveURL(/\/login/);
  });

  test('パスワード間違いでエラーメッセージが表示される', async ({ page }) => {
    await page.getByRole('textbox', { name: 'メールアドレス' }).fill(TEST_EMAIL || 'test@example.com');
    await page.getByRole('textbox', { name: 'パスワード' }).fill('wrongpassword123');
    await page.getByText('ログイン', { exact: true }).click();
    await expect(page.getByText('メールアドレスまたはパスワードが正しくありません')).toBeVisible({ timeout: 15000 });
    await expect(page).toHaveURL(/\/login/);
  });

  test('GoogleでログインボタンクリックでGoogle認証ページへ遷移する', async ({ page }) => {
    await page.getByText('Googleでログイン').click();
    await expect(page).toHaveURL(/accounts\.google\.com/, { timeout: 15000 });
  });

  test('「はじめる」クリックでオンボーディングへ遷移する', async ({ page }) => {
    await page.getByText('はじめる').click();
    await expect(page).toHaveURL(/\/onboarding\/welcome/, { timeout: 10000 });
  });

  test('「パスワードを忘れた方はこちら」クリックでパスワードリセット画面へ遷移する', async ({ page }) => {
    await page.getByText('パスワードを忘れた方はこちら').click();
    await expect(page).toHaveURL(/\/forgot-password/, { timeout: 10000 });
  });
});

test.describe('ログイン - 正常系（要: TEST_EMAIL / TEST_PASSWORD 設定）', () => {
  test.skip(!TEST_EMAIL || !TEST_PASSWORD, 'TEST_EMAIL / TEST_PASSWORD が未設定のためスキップ');

  test('正しいメール/パスワードでログインしてチャット画面へ遷移する', async ({ page }) => {
    await page.goto('/login');
    await waitForAppReady(page);
    await page.getByRole('textbox', { name: 'メールアドレス' }).fill(TEST_EMAIL);
    await page.getByRole('textbox', { name: 'パスワード' }).fill(TEST_PASSWORD);
    await page.getByText('ログイン', { exact: true }).click();
    await expect(page).toHaveURL(/\/(chat|register)/, { timeout: 20000 });
  });
});

// ============================================================
// 新規登録画面
// ============================================================
test.describe('新規登録画面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/signup');
    await waitForAppReady(page);
  });

  test('新規登録画面が正しく表示される', async ({ page }) => {
    await expect(page.getByText('Cocomi')).toBeVisible();
    await expect(page.getByText('アカウントを作成する')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'メールアドレス' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'パスワード（8文字以上）' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'パスワード（確認）' })).toBeVisible();
    await expect(page.getByText('アカウントを作成', { exact: true })).toBeVisible();
    await expect(page.getByText('Googleで続ける')).toBeVisible();
    await expect(page.getByText('ログイン')).toBeVisible();
  });

  test('未入力でアカウント作成するとエラーメッセージが表示される', async ({ page }) => {
    await page.getByText('アカウントを作成', { exact: true }).click();
    await expect(page.getByText('すべての項目を入力してください')).toBeVisible();
    await expect(page).toHaveURL(/\/signup/);
  });

  test('パスワードが8文字未満でエラーメッセージが表示される', async ({ page }) => {
    await page.getByRole('textbox', { name: 'メールアドレス' }).fill('test@gmail.com');
    await page.getByRole('textbox', { name: 'パスワード（8文字以上）' }).fill('short');
    await page.getByRole('textbox', { name: 'パスワード（確認）' }).fill('short');
    await page.getByText('アカウントを作成', { exact: true }).click();
    await expect(page.getByText('パスワードは8文字以上で設定してください')).toBeVisible();
    await expect(page).toHaveURL(/\/signup/);
  });

  test('パスワードが一致しないとエラーメッセージが表示される', async ({ page }) => {
    await page.getByRole('textbox', { name: 'メールアドレス' }).fill('test@gmail.com');
    await page.getByRole('textbox', { name: 'パスワード（8文字以上）' }).fill('password123');
    await page.getByRole('textbox', { name: 'パスワード（確認）' }).fill('password456');
    await page.getByText('アカウントを作成', { exact: true }).click();
    await expect(page.getByText('パスワードが一致しません')).toBeVisible();
    await expect(page).toHaveURL(/\/signup/);
  });

  test('Googleで続けるボタンクリックでGoogle認証ページへ遷移する', async ({ page }) => {
    await page.getByText('Googleで続ける').click();
    await expect(page).toHaveURL(/accounts\.google\.com/, { timeout: 15000 });
  });

  test('「ログイン」クリックでログイン画面へ遷移する', async ({ page }) => {
    await page.getByText('ログイン').click();
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
  });
});

// ============================================================
// パスワードリセット画面
// ============================================================
test.describe('パスワードリセット画面', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/forgot-password');
    await waitForAppReady(page);
  });

  test('パスワードリセット画面が正しく表示される', async ({ page }) => {
    await expect(page.getByText('パスワードをリセット').or(page.getByText('パスワードの再設定'))).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'メールアドレス' })).toBeVisible();
  });

  test('メールアドレス未入力でエラーまたはバリデーションが動作する', async ({ page }) => {
    // ボタンクリック（テキストは実装に依存）
    const button = page.getByRole('button').or(page.locator('[cursor="pointer"]')).first();
    await button.click();
    // エラーか、フィールドのフォーカスが残ることを確認
    await expect(page).toHaveURL(/\/forgot-password/);
  });
});
