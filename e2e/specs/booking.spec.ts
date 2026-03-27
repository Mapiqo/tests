import { test, expect } from '@playwright/test';

test.describe('Booking flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByTestId('email-input').fill('test@mapiqo.com');
    await page.getByTestId('password-input').fill('SecurePass123!');
    await page.getByTestId('login-submit').click();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('should display available services list', async ({ page }) => {
    await page.goto('/services');
    await expect(page.getByTestId('services-list')).toBeVisible();
    await expect(page.getByTestId('service-card').first()).toBeVisible();
  });

  test('should open service details page', async ({ page }) => {
    await page.goto('/services');
    await page.getByTestId('service-card').first().click();
    await expect(page).toHaveURL(/\/services\/\w+/);
    await expect(page.getByTestId('service-details')).toBeVisible();
  });

  test('should show seat map for selected service', async ({ page }) => {
    await page.goto('/services');
    await page.getByTestId('service-card').first().click();
    await expect(page.getByTestId('seat-map')).toBeVisible();
  });

  test('should select a seat on the map', async ({ page }) => {
    await page.goto('/services');
    await page.getByTestId('service-card').first().click();
    await expect(page.getByTestId('seat-map')).toBeVisible();

    await page.getByTestId('seat-marker').first().click();
    await expect(page.getByTestId('seat-marker').first()).toHaveClass(/selected/);
  });

  test('should create a booking for selected seat and time', async ({ page }) => {
    await page.goto('/services');
    await page.getByTestId('service-card').first().click();

    await page.getByTestId('seat-marker').first().click();
    await page.getByTestId('time-slot').first().click();
    await page.getByTestId('book-button').click();

    await expect(page.getByTestId('booking-confirmation')).toBeVisible();
  });

  test('should display booking in "My Bookings"', async ({ page }) => {
    await page.goto('/bookings');
    await expect(page.getByTestId('bookings-list')).toBeVisible();
    await expect(page.getByTestId('booking-item').first()).toBeVisible();
  });

  test('should cancel a booking', async ({ page }) => {
    await page.goto('/bookings');
    await page.getByTestId('booking-item').first().getByTestId('cancel-booking').click();
    await page.getByTestId('confirm-cancel').click();

    await expect(page.getByText(/cancelled/i)).toBeVisible();
  });
});
