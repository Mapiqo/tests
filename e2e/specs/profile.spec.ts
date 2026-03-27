import { test, expect } from '@playwright/test';

test.describe('User profile', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByTestId('email-input').fill('test@mapiqo.com');
    await page.getByTestId('password-input').fill('SecurePass123!');
    await page.getByTestId('login-submit').click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto('/profile');
  });

  test('should display user profile page', async ({ page }) => {
    await expect(page.getByTestId('profile-page')).toBeVisible();
  });

  test('should show user name and email', async ({ page }) => {
    await expect(page.getByTestId('profile-name')).toBeVisible();
    await expect(page.getByTestId('profile-email')).toBeVisible();
    await expect(page.getByTestId('profile-email')).toHaveText(/test@mapiqo\.com/);
  });

  test('should update profile name', async ({ page }) => {
    await page.getByTestId('profile-name-input').clear();
    await page.getByTestId('profile-name-input').fill('Updated Name');
    await page.getByTestId('profile-save').click();

    await expect(page.getByText(/updated/i)).toBeVisible();
    await expect(page.getByTestId('profile-name-input')).toHaveValue('Updated Name');
  });

  test('should update phone number', async ({ page }) => {
    await page.getByTestId('profile-phone-input').clear();
    await page.getByTestId('profile-phone-input').fill('+380991234567');
    await page.getByTestId('profile-save').click();

    await expect(page.getByText(/updated/i)).toBeVisible();
    await expect(page.getByTestId('profile-phone-input')).toHaveValue('+380991234567');
  });
});
