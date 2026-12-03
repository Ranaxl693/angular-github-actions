import { expect, test } from '@playwright/test';

test('loads both remotes and shares the lib-core singleton under a Pages subfolder', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('NG0912')) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  const cards = page.locator('app-ui-card');
  await expect(cards.getByRole('heading', { name: 'Host application', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'MFE 1 · Products' }).click();
  await expect(cards.getByRole('heading', { name: 'MFE 1 · Products' })).toBeVisible();
  await expect(page).toHaveURL(/\/mfe1$/);
  const addButtons = page.locator('app-ui-button').getByRole('button', { name: 'Add item' });
  await addButtons.first().click();
  await expect(addButtons).toHaveCount(await page.getByRole('listitem').count());
  await expect(page.getByTestId('host-count')).toHaveText('1');
  await page.getByRole('link', { name: 'MFE 2 · Selection' }).click();
  await expect(page).toHaveURL(/\/mfe2$/);
  await expect(cards.getByRole('heading', { name: 'MFE 2 · Selection' })).toBeVisible();
  await expect(page.getByTestId('selection-count')).toHaveText('1');
  await page
    .locator('app-ui-button')
    .getByRole('button', { name: 'Clear selection' })
    .press('Enter');
  await expect(page.getByTestId('host-count')).toHaveText('0');
  await expect(page.getByTestId('selection-count')).toHaveText('0');
  await page.reload();
  await expect(page).toHaveURL(/\/mfe2\/$/);
  await expect(cards.getByRole('heading', { name: 'MFE 2 · Selection' })).toBeVisible();
  expect(errors).toEqual([]);
});

for (const [remote, heading, action] of [
  ['mfe1', 'MFE 1 · Products', 'Add item'],
  ['mfe2', 'MFE 2 · Selection', 'Clear selection'],
]) {
  test(`${remote} also launches standalone`, async ({ page }) => {
    await page.goto(`remotes/${remote}/`);
    await expect(page.locator('app-ui-card').getByRole('heading', { name: heading })).toBeVisible();
    const remoteButtons = page.locator('app-ui-button').getByRole('button', { name: action });
    await expect(remoteButtons.first()).toBeVisible();
    await expect(remoteButtons).toHaveCount(
      await page.getByRole('button', { name: action }).count(),
    );
    if (remote === 'mfe1') {
      await remoteButtons.first().press('Enter');
      await expect(page.getByText('Selected items: 1', { exact: true })).toBeVisible();
    }
  });
}

test('falls back to a native button when the Button exposure is unavailable', async ({ page }) => {
  const buttonModule = /\/remotes\/lib-ui\/Button-[^/?]+\.js(?:\?|$)/;
  await page.route(buttonModule, (route) => route.abort());
  const failure = page.waitForEvent('requestfailed', (request) => buttonModule.test(request.url()));
  await page.goto('./');
  await page.getByRole('link', { name: 'MFE 1 · Products' }).click();
  await failure;
  await expect(page.locator('app-ui-button')).toHaveCount(0);
  await page.getByRole('button', { name: 'Add item' }).first().click();
  await page.getByRole('link', { name: 'MFE 2 · Selection' }).click();
  await expect(
    page.locator('app-ui-card').getByRole('heading', { name: 'MFE 2 · Selection' }),
  ).toBeVisible();
  await expect(page.locator('app-ui-button')).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear selection' }).click();
  await expect(page.getByTestId('host-count')).toHaveText('0');
});

for (const [asset, path] of [
  ['entry', /\/remotes\/lib-ui\/remoteEntry\.json(?:\?|$)/],
  ['module', /\/remotes\/lib-ui\/[^/?]+\.js(?:\?|$)/],
] as const) {
  test(`keeps content interactive when the UI remote ${asset} is unavailable`, async ({ page }) => {
    await page.route(path, (route) => route.abort());
    const failure = page.waitForEvent('requestfailed', (request) => path.test(request.url()));
    await page.goto('./');
    await failure;
    await expect(page.getByRole('heading', { name: 'Host application' })).toBeVisible();
    await page.getByRole('link', { name: 'MFE 1 · Products' }).click();
    await page.getByRole('button', { name: 'Add item' }).first().click();
    await expect(page.getByTestId('host-count')).toHaveText('1');
    await page.getByRole('link', { name: 'MFE 2 · Selection' }).click();
    await expect(page.getByTestId('selection-count')).toHaveText('1');
    await page.getByRole('button', { name: 'Clear selection' }).click();
    await expect(page.getByTestId('host-count')).toHaveText('0');
    await expect(page.locator('app-ui-card')).toHaveCount(0);
  });
}

test('direct MFE1 entry defers MFE2 and reuses UI exposures on navigation', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(new URL(request.url()).pathname));
  const mfe2Entries = () => requests.filter((path) => path.endsWith('/remotes/mfe2/remoteEntry.json'));
  const uiModules = () => requests.filter((path) => /\/remotes\/lib-ui\/(?:Button|Card)-[^/]+\.js$/.test(path));

  await page.goto('mfe1/');
  await page.locator('app-ui-card app-ui-button button').first().click();
  await expect(page.getByTestId('host-count')).toHaveText('1');
  expect(mfe2Entries()).toHaveLength(0);
  const initialUi = uiModules();
  expect(initialUi.some((path) => path.includes('/Button-'))).toBe(true);
  expect(initialUi.some((path) => path.includes('/Card-'))).toBe(true);

  await page.getByRole('link', { name: 'MFE 2 · Selection' }).click();
  await expect(page.getByTestId('selection-count')).toHaveText('1');
  await page.locator('app-ui-button button').click();
  await expect(page.getByTestId('host-count')).toHaveText('0');
  await page.getByRole('link', { name: 'MFE 1 · Products' }).click();
  await expect(page.locator('app-ui-button button').first()).toBeVisible();
  expect(mfe2Entries()).toHaveLength(1);
  expect(uiModules()).toEqual(initialUi);
});
