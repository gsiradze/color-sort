import { expect, test } from '@playwright/test';

test('main menu shows the PaintSort wordmark', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/PaintSort/i);
  await expect(page.getByRole('button', { name: /Play|Continue/ })).toBeVisible();
});

test('first-run Play routes into the interactive tutorial', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: /Play|Continue/ }).click({ force: true });

  // Tutorial intro card.
  await expect(page.getByRole('heading', { name: /Learn in 30 seconds/i })).toBeVisible();
  await page.getByRole('button', { name: /^Begin/ }).click();

  // Beat 1 caption + tutorial cans.
  await expect(page.getByText(/Tap this can/i)).toBeVisible();
  const cans = page.getByRole('button', { name: /^Tutorial can \d+/ });
  expect(await cans.count()).toBe(3);
});

test('skip tutorial lands on real Level 1', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: /Play|Continue/ }).click({ force: true });
  await page.getByRole('button', { name: /skip and play/i }).click();
  // Skip-confirm popover.
  await page.getByRole('button', { name: /^Skip$/ }).click();
  // Real play screen — shows "Level 1" and the game cans.
  await expect(page.getByText(/Level 1/)).toBeVisible();
  const cans = page.getByRole('button', { name: /^Can \d+/ });
  await expect(cans.first()).toBeVisible();
});
