import { Page, expect } from '@playwright/test';

/**
 * Expo web が完全にロードされるまで待機
 */
export async function waitForAppReady(page: Page): Promise<void> {
  // Expo web は動的にレンダリングされるため、コンテンツが出るまで待つ
  await page.waitForFunction(
    () => document.querySelectorAll('*').length > 50,
    { timeout: 15000 }
  );
  // 追加の安定待機
  await page.waitForTimeout(500);
}

/**
 * ログイン画面に移動して認証する（テスト高速化用）
 */
export async function loginAs(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/login');
  await waitForAppReady(page);
  await page.getByRole('textbox', { name: 'メールアドレス' }).fill(email);
  await page.getByRole('textbox', { name: 'パスワード' }).fill(password);
  await page.getByText('ログイン', { exact: true }).click();
  // chat か register のどちらかに遷移するまで待つ
  await expect(page).toHaveURL(/\/(chat|register)/, { timeout: 20000 });
}

/**
 * 画面上のエラーメッセージを取得
 */
export async function getErrorMessage(page: Page): Promise<string> {
  const errorEl = page.locator('[style*="DC2626"], [style*="FEE2E2"]').first();
  await errorEl.waitFor({ timeout: 10000 });
  return errorEl.innerText();
}
