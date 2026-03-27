import { test, expect } from '@playwright/test';

test.describe('Service browsing', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display services list on main page', async ({ page }) => {
    await expect(page.getByTestId('services-list')).toBeVisible();
    await expect(page.getByTestId('service-card').first()).toBeVisible();
  });

  test('should filter services by search query', async ({ page }) => {
    await page.getByTestId('search-input').fill('coworking');
    await expect(page.getByTestId('service-card')).not.toHaveCount(0);

    const cards = page.getByTestId('service-card');
    const count = await cards.count();
    for (let i = 0; i < count; i++) {
      await expect(cards.nth(i)).toContainText(/coworking/i);
    }
  });

  test('should open service detail page', async ({ page }) => {
    await page.getByTestId('service-card').first().click();
    await expect(page).toHaveURL(/\/services\/\w+/);
    await expect(page.getByTestId('service-details')).toBeVisible();
  });

  test('should display service information (name, description, address)', async ({ page }) => {
    await page.getByTestId('service-card').first().click();

    await expect(page.getByTestId('service-name')).toBeVisible();
    await expect(page.getByTestId('service-description')).toBeVisible();
    await expect(page.getByTestId('service-address')).toBeVisible();
  });

  test('should show service map with seats', async ({ page }) => {
    await page.getByTestId('service-card').first().click();

    await expect(page.getByTestId('seat-map')).toBeVisible();
    await expect(page.getByTestId('seat-marker').first()).toBeVisible();
  });
});
