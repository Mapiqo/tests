import { test, expect } from '@playwright/test';

test.describe('Leaflet map', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByTestId('email-input').fill('test@mapiqo.com');
    await page.getByTestId('password-input').fill('SecurePass123!');
    await page.getByTestId('login-submit').click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto('/services');
    await page.getByTestId('service-card').first().click();
  });

  test('should render map container', async ({ page }) => {
    await expect(page.getByTestId('seat-map')).toBeVisible();
    await expect(page.locator('.leaflet-container')).toBeVisible();
  });

  test('should load map tiles', async ({ page }) => {
    await expect(page.locator('.leaflet-tile-loaded').first()).toBeVisible();
  });

  test('should display seat markers on map', async ({ page }) => {
    await expect(page.getByTestId('seat-marker').first()).toBeVisible();
    const count = await page.getByTestId('seat-marker').count();
    expect(count).toBeGreaterThan(0);
  });

  test('should select seat by clicking marker', async ({ page }) => {
    await page.getByTestId('seat-marker').first().click();
    await expect(page.getByTestId('seat-marker').first()).toHaveClass(/selected/);
  });

  test('should show seat info popup on marker click', async ({ page }) => {
    await page.getByTestId('seat-marker').first().click();
    await expect(page.locator('.leaflet-popup')).toBeVisible();
    await expect(page.getByTestId('seat-info-popup')).toBeVisible();
  });
});
