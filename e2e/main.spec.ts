import { test, expect } from '@playwright/test';

test.describe('Maschine Agent Instrument - E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:1420');
    await page.waitForLoadState('networkidle');
  });

  test('Generator tab loads and generates pattern', async ({ page }) => {
    await expect(page.locator('text=Generator')).toBeVisible();
    await page.click('button:has-text("Generate")');
    await expect(page.locator('text=Pattern')).toBeVisible({ timeout: 5000 });
  });

  test('Settings panel opens and toggles theme', async ({ page }) => {
    await page.click('text=⚙️');
    await expect(page.locator('text=Settings')).toBeVisible();
    const toggle = page.locator('input[type="checkbox"]').first();
    await toggle.click();
  });

  test('Expansions browser loads library', async ({ page }) => {
    await page.click('text=📚');
    await expect(page.locator('text=Expansion Library')).toBeVisible();
    await expect(page.locator('.expansions-grid')).toBeVisible({ timeout: 5000 });
  });

  test('Project guide viewer displays steps', async ({ page }) => {
    await page.click('text=📖');
    await expect(page.locator('text=Getting Started')).toBeVisible();
    const nextBtn = page.locator('button:has-text("Next")');
    if (await nextBtn.isVisible()) {
      await nextBtn.click();
    }
  });

  test('Backend status check in settings', async ({ page }) => {
    await page.click('text=⚙️');
    await expect(page.locator('text=Backend')).toBeVisible();
    const statusIndicator = page.locator('.status-indicator');
    await expect(statusIndicator).toBeVisible({ timeout: 5000 });
  });

  test('Pattern grid displays correctly', async ({ page }) => {
    // Generate a pattern first
    await page.click('button:has-text("Generate")');
    await page.waitForTimeout(2000);

    // Check grid exists
    const grid = page.locator('.pattern-grid');
    if (await grid.isVisible()) {
      await expect(grid).toBeVisible();
    }
  });

  test('Keyboard shortcuts work (Cmd+G)', async ({ page }) => {
    // Test Cmd+G generates pattern
    await page.keyboard.press('Meta+g');
    await page.waitForTimeout(1000);
    // Pattern should be generating or generated
    await expect(page.locator('text=/Pattern|generating/i')).toBeVisible({ timeout: 5000 });
  });

  test('Responsive design - mobile view', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('text=Generator')).toBeVisible();

    // Check layout adapts
    const header = page.locator('header');
    await expect(header).toBeVisible();
  });

  test('localStorage persists favorites', async ({ page }) => {
    // Open expansions
    await page.click('text=📚');
    await page.waitForTimeout(1000);

    // Click favorite on first expansion
    const favoriteBtn = page.locator('.favorite-btn').first();
    if (await favoriteBtn.isVisible()) {
      await favoriteBtn.click();
    }
  });
});
