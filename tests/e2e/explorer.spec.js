import { expect, test } from '@playwright/test';

// Reduced motion keeps the planets still, so every run looks the same.
test.use({ contextOptions: { reducedMotion: 'reduce' } });
const planet = (page, name) => page.getByRole('navigation').getByRole('button', { name });

test('full workflow: visit Saturn, register, save, reopen, log out', async ({ page }) => {
  await page.goto('/');
  await planet(page, 'Saturn').click();
  await expect(page.getByRole('heading', { name: 'Saturn' })).toBeVisible();
  await page.getByRole('button', { name: 'Log in to save Saturn' }).click();
  await page.getByLabel('Email').fill(`user-${crypto.randomUUID()}@example.com`);
  await page.getByLabel('Password').fill('Passw0rd!');
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByLabel('Note (optional)').fill('Best rings');
  await page.getByRole('button', { name: 'Save Saturn' }).click();
  await planet(page, 'Mars').click();
  await page.getByRole('button', { name: 'Saved planets (1)' }).click();
  await expect(page.getByText('Best rings')).toBeVisible();
  await page.getByLabel('Saved planets').getByRole('button', { name: 'Saturn' }).click();
  await expect(page.getByRole('button', { name: 'Remove from saved' })).toBeVisible();
  await page.getByRole('button', { name: 'Saved planets (1)' }).click();
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page.getByRole('button', { name: 'Log in', exact: true })).toBeVisible();
});

test('3D scene: clicking a planet in space opens its facts', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();
  // Search the picture for a point where the cursor becomes a hand. That point is a planet.
  const spot = () => canvas.evaluate((element) => {
    for (let y = 100; y < innerHeight - 100; y += 6) {
      for (let x = 450; x < innerWidth - 10; x += 6) {
        element.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y }));
        if (element.style.cursor === 'pointer') return { x, y };
      }
    }
    return null;
  });
  await expect.poll(spot).not.toBeNull();
  const { x, y } = await spot();
  await page.mouse.click(x, y);
  await expect(page.locator('.panel h1')).toBeVisible();
});

test('login with an unknown account shows an error', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.getByLabel('Email').fill('nobody@example.com');
  await page.getByLabel('Password').fill('Passw0rd!');
  await page.getByLabel('Account').getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('alert')).toHaveText('Wrong email or password');
});

test('mocked API: a server failure shows a message', async ({ page }) => {
  await page.route('**/api/planets', (route) => route.fulfill({ status: 500, json: { error: 'Internal server error' } }));
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('Could not load the planets');
});
