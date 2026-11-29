import { test, expect, type Page } from '@playwright/test';
async function backendMode(page: Page, invalid = false) {
  await page.route(/https:\/\/(?:images\.unsplash\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//, route => route.abort());
  await page.route(/\/src\/main\.tsx(?:\?|$)/, async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace('readBackendConfig(import.meta.env,', `readBackendConfig({...import.meta.env,VITE_DATA_MODE:'backend',VITE_SUPABASE_URL:'http://127.0.0.1:55321',VITE_SUPABASE_PUBLISHABLE_KEY:'${invalid ? 'sb_secret_test' : 'sb_publishable_synthetic'}'},`);
    await route.fulfill({ response, body });
  });
}
test('backend empty feeds remain empty and anonymous discovery needs no account', async ({ page }) => {
  await backendMode(page);
  await page.route('http://127.0.0.1:55321/rest/v1/**', route => route.fulfill({ json: [], headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' } }));
  await page.goto('/', { waitUntil: 'domcontentloaded' }); await expect(page.getByText('No published venues or offers. Publication is disabled.')).toBeVisible();
  await expect(page.locator('.card')).toHaveCount(0); await expect(page.getByLabel('Choose city')).toHaveValue('Las Vegas');
  await expect(page.locator('.results-row')).toContainText('Venue discovery');
  await expect(page.locator('.results-row')).not.toContainText('Demo offers');
  await page.getByLabel('Choose city').selectOption('New York City'); await expect(page.locator('.card')).toHaveCount(0);
  await page.getByText('Local test account', { exact: true }).click(); await expect(page.getByRole('button', { name: 'Register test account' })).toBeVisible();
  await expect(page.getByText('Cinder Circuit', { exact: true })).toHaveCount(0);
});
test('backend outage has a retry and never substitutes demo venues', async ({ page }) => {
  await backendMode(page); await page.route('http://127.0.0.1:55321/**', route => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' }); await expect(page.getByText('Backend unavailable. No listings loaded.')).toBeVisible(); await expect(page.locator('.card')).toHaveCount(0);
  await page.getByRole('button', { name: 'Refresh backend' }).click(); await expect(page.getByText('Backend unavailable. No listings loaded.')).toBeVisible();
});
test('invalid configuration fails without falling back or displaying keys', async ({ page }) => {
  await backendMode(page, true); await page.goto('/'); await expect(page.getByRole('heading', { name: 'Backend configuration unavailable' })).toBeVisible(); await expect(page.locator('body')).not.toContainText('sb_secret_test'); await expect(page.locator('.card')).toHaveCount(0);
});

test('backend controls clear simulated browser and native top insets without double padding', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 812 });
  await backendMode(page);
  await page.route('http://127.0.0.1:55321/rest/v1/**', route => route.fulfill({ json: [], headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' } }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const panel = page.getByRole('region', { name: 'Local backend mode' });
  await expect(panel).toBeVisible();
  await page.addStyleTag({ content: ':root{--top-safe-area:47px!important}.backend-status{--dusk-native-top-inset:32px!important}' });
  expect(await panel.evaluate(element => getComputedStyle(element).paddingTop)).toBe('63px');
  expect((await panel.locator('strong').boundingBox())!.y).toBeGreaterThanOrEqual(63);
  await page.addStyleTag({ content: '.backend-status{--dusk-native-top-inset:60px!important}' });
  expect(await panel.evaluate(element => getComputedStyle(element).paddingTop)).toBe('76px');
  await panel.getByText('Local test account', { exact: true }).click();
  await expect(panel.getByRole('button', { name: 'Register test account' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
for (const viewport of [{ width: 844, height: 390 }, { width: 844, height: 240 }]) {
  test(`short landscape account controls scroll without navigation overlap at ${viewport.height}px`, async ({ page }) => {
    await page.setViewportSize(viewport); await backendMode(page);
    await page.route('http://127.0.0.1:55321/rest/v1/**', route => route.fulfill({ json: [], headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' } }));
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const panel = page.getByRole('region', { name: 'Local backend mode' });
    const nav = page.getByRole('navigation', { name: 'App navigation' });
    const heading = (await panel.locator('strong').boundingBox())!;
    const navigation = (await nav.boundingBox())!;
    expect(navigation.y).toBeGreaterThanOrEqual(heading.y + heading.height);
    expect(navigation.y + navigation.height).toBeLessThanOrEqual(viewport.height);
    await panel.getByText('Local test account', { exact: true }).click();
    const input = panel.getByLabel('Email', { exact: true }); await input.focus();
    expect(await nav.evaluate(element => getComputedStyle(element).position)).toBe('static');
    const verify = panel.getByRole('button', { name: 'Verify email code' });
    await verify.scrollIntoViewIfNeeded(); await expect(verify).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
    await page.setViewportSize({ width: 390, height: 812 }); await input.blur();
    expect(await nav.evaluate(element => getComputedStyle(element).position)).toBe('fixed');
  });
}
test('desktop navigation is anchored to the application header below backend controls', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 }); await backendMode(page);
  await page.route('http://127.0.0.1:55321/rest/v1/**', route => route.fulfill({ json: [], headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' } }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const panel = (await page.getByRole('region', { name: 'Local backend mode' }).boundingBox())!;
  const navigation = (await page.getByRole('navigation', { name: 'App navigation' }).boundingBox())!;
  expect(navigation.y).toBeGreaterThanOrEqual(panel.y + panel.height);
});
