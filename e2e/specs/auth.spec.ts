import { test, expect } from '@playwright/test';

test.describe('Auth flows', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('should display login page', async ({ page }) => {
    await expect(page.getByTestId('login-form')).toBeVisible();
    await expect(page.getByTestId('email-input')).toBeVisible();
    await expect(page.getByTestId('password-input')).toBeVisible();
    await expect(page.getByTestId('login-submit')).toBeVisible();
  });

  test('should show validation errors for empty fields', async ({ page }) => {
    await page.getByTestId('login-submit').click();

    await expect(page.getByTestId('email-error')).toBeVisible();
    await expect(page.getByTestId('password-error')).toBeVisible();
  });

  test('should login with valid credentials', async ({ page }) => {
    await page.getByTestId('email-input').fill('test@mapiqo.com');
    await page.getByTestId('password-input').fill('SecurePass123!');
    await page.getByTestId('login-submit').click();

    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('should register new client account', async ({ page }) => {
    await page.getByTestId('register-link').click();
    await expect(page).toHaveURL(/\/register/);

    await page.getByTestId('name-input').fill('Test User');
    await page.getByTestId('email-input').fill('newuser@mapiqo.com');
    await page.getByTestId('password-input').fill('SecurePass123!');
    await page.getByTestId('confirm-password-input').fill('SecurePass123!');
    await page.getByTestId('register-submit').click();

    await expect(page.getByTestId('verification-code-input')).toBeVisible();
  });

  test('should show verification code input after registration', async ({ page }) => {
    await page.goto('/register');

    await page.getByTestId('name-input').fill('Verify User');
    await page.getByTestId('email-input').fill('verify@mapiqo.com');
    await page.getByTestId('password-input').fill('SecurePass123!');
    await page.getByTestId('confirm-password-input').fill('SecurePass123!');
    await page.getByTestId('register-submit').click();

    await expect(page.getByTestId('verification-code-input')).toBeVisible();
    await expect(page.getByText(/verification/i)).toBeVisible();
  });

  test('should logout successfully', async ({ page }) => {
    await page.getByTestId('email-input').fill('test@mapiqo.com');
    await page.getByTestId('password-input').fill('SecurePass123!');
    await page.getByTestId('login-submit').click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.getByTestId('logout-button').click();
    await expect(page).toHaveURL(/\/login/);
  });
});
