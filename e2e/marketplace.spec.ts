import { expect, test } from '@playwright/test';

const SAMPLE_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

test.describe('CraftLoom Marketplace E2E', () => {
  test('renders homepage hero, categories, and seeded featured pieces', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: /Objects shaped by hand, made to outlast trends\./i }),
    ).toBeVisible();

    await expect(page.getByText('Speckled Stoneware Pour-Over Carafe')).toBeVisible();
    await expect(page.getByText('Indigo & Natural Wool Loomed Throw')).toBeVisible();
  });

  test('filters catalog by category and search query on Explore', async ({ page }) => {
    await page.goto('/explore');

    await expect(page.getByText('Speckled Stoneware Pour-Over Carafe')).toBeVisible();

    await page.getByRole('button', { name: 'Ceramics & Pottery' }).click();
    await expect(page.getByText('Speckled Stoneware Pour-Over Carafe')).toBeVisible();
    await expect(page.getByText('Indigo & Natural Wool Loomed Throw')).toHaveCount(0);

    await page.getByRole('button', { name: 'All Crafts' }).click();
    await page.getByPlaceholder('Search walnut, linen, ceramic...').fill('Walnut');
    await expect(page.getByText('Hand-Turned Black Walnut Serving Bowl')).toBeVisible();
  });

  test('displays independent artisan studios on Artisans page', async ({ page }) => {
    await page.goto('/artisans');

    await expect(page.getByText('Hearthstone Ceramics')).toBeVisible();
    await expect(page.getByText('Sierra Loom Co.')).toBeVisible();
    await expect(page.getByText('Alder & Grain Studio')).toBeVisible();
  });

  test('allows demo login, local photo upload via Next.js route, and listing creation', async ({
    page,
  }) => {
    const uniqueSuffix = Date.now().toString().slice(-5);
    const title = `E2E Stoneware Tea Bowl ${uniqueSuffix}`;

    await page.goto('/create');

    await expect(page.getByText('Sign in required to publish')).toBeVisible();
    await page.getByTestId('create-demo-btn').click();

    await expect(page.getByTestId('nav-user-badge')).toContainText('Demo · Elena Vance');

    await page.locator('#craft-title').fill(title);
    await page
      .locator('#craft-description')
      .fill('Wheel-thrown stoneware matcha bowl finished with natural mineral ash glaze.');
    await page.locator('#craft-price').fill('48');
    await page.locator('#craft-materials').fill('Stoneware Clay, Ash Glaze');
    await page.locator('#craft-stock').fill('3');

    await page.getByTestId('craft-photo-input').setInputFiles({
      name: 'artisan-bowl.png',
      mimeType: 'image/png',
      buffer: Buffer.from(SAMPLE_PNG_BASE64, 'base64'),
    });

    await expect(page.getByTestId('uploaded-photo-status')).toContainText('Uploaded locally:');

    await page.getByTestId('submit-craft-btn').click();

    await page.waitForURL(/\/products\/e2e-stoneware-tea-bowl-/);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await expect(page.getByText('$48.00')).toBeVisible();
    await expect(page.getByText('Hearthstone Ceramics')).toBeVisible();

    const productImg = page.locator(`img[alt="${title}"]`);
    await expect(productImg).toHaveAttribute('src', /^\/api\/upload\/.+\.png$/);

    await page.getByTestId('nav-logout').click();
    await expect(page.getByTestId('nav-demo-login')).toBeVisible();
  });
});
