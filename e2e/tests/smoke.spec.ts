import { expect, test } from '@playwright/test';

test.describe('CRM Foundation Smoke Flow', () => {
  test('renders home page and checks backend health endpoint', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: /CRM System — Monolito Modular/i }),
    ).toBeVisible();

    await expect(page.getByText(/Estado del servicio API/i)).toBeVisible();
  });
});
