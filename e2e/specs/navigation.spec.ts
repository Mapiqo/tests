import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('should navigate to home page', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByTestId('home-page')).toBeVisible();
  });

  test('should navigate to login page', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByTestId('login-form')).toBeVisible();
  });

  test('should show 404 for unknown routes', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');
    await expect(page.getByTestId('not-found-page')).toBeVisible();
    await expect(page.getByText(/404/)).toBeVisible();
  });

  test('should be responsive on mobile viewport (390x844)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await expect(page.getByTestId('home-page')).toBeVisible();
    await expect(page.getByTestId('mobile-menu-toggle')).toBeVisible();
  });

  test('should have correct page titles', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/mapiqo/i);

    await page.goto('/login');
    await expect(page).toHaveTitle(/login|mapiqo/i);
  });
});
