import { expect, test, type Locator, type Page } from '@playwright/test';

test.use({ hasTouch: true });

async function settled(popup: Locator): Promise<void> {
  await expect(popup).toBeVisible();
  await popup.evaluate(async (element) => {
    await Promise.all(
      element.getAnimations().map((animation) => animation.finished.catch(() => undefined))
    );
  });
}

async function checkPlacement(page: Page, popup: Locator): Promise<void> {
  await settled(popup);
  const bounds = (await popup.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(bounds.x).toBeGreaterThanOrEqual(-1);
  expect(bounds.y).toBeGreaterThanOrEqual(-1);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(viewport.height + 1);
  if (viewport.width < 768) {
    expect(Math.abs(bounds.x)).toBeLessThan(1);
    expect(Math.abs(bounds.width - viewport.width)).toBeLessThan(1);
    expect(Math.abs(bounds.y + bounds.height - viewport.height)).toBeLessThan(1);
  }
}

test('creation and discard confirmation adapt at 768px without resetting the form', async ({
  page
}) => {
  const original = page.viewportSize()!;
  await page.goto('/dashboard/clients');
  await page.getByRole('button', { name: 'Додати клієнта', exact: true }).first().click();
  const popup = page.getByRole('dialog');
  await checkPlacement(page, popup);
  const field = popup.getByRole('textbox', { name: 'Ім’я клієнта *' });
  await field.fill('Збережений чернетковий клієнт');
  await page.setViewportSize({ width: original.width < 768 ? 1100 : 390, height: 844 });
  await checkPlacement(page, popup);
  await expect(field).toHaveValue('Збережений чернетковий клієнт');
  await page.setViewportSize({ width: 767, height: 600 });
  await checkPlacement(page, popup);
  await page.keyboard.press('Escape');
  const confirmation = page.getByRole('alertdialog');
  await checkPlacement(page, confirmation);
  await confirmation.getByRole('button', { name: 'Продовжити редагування', exact: true }).click();
  await expect(confirmation).toBeHidden();
  await expect(field).toHaveValue('Збережений чернетковий клієнт');
  await page.setViewportSize({ width: 768, height: 600 });
  await settled(popup);
  const desktop = (await popup.boundingBox())!;
  expect(desktop.width).toBeLessThan(768);
  await expect(field).toHaveValue('Збережений чернетковий клієнт');
});

test('stock editor and settings use bottom drawers on mobile and keep their desktop layouts', async ({
  page
}, info) => {
  await page.goto('/dashboard/inventory');
  await page.getByRole('button', { name: 'Нова позиція', exact: true }).click();
  await checkPlacement(page, page.getByRole('dialog'));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('button', { name: 'Налаштування', exact: true }).click();
  const settings = page.getByRole('dialog', { name: 'Налаштування', exact: true });
  await checkPlacement(page, settings);
  await settings.getByRole('combobox', { name: 'Тема оформлення', exact: true }).click();
  await page.getByRole('option', { name: 'Supabase', exact: true }).click();
  await expect(settings).toBeVisible();
  await page.screenshot({
    path: info.outputPath('responsive-settings.png'),
    animations: 'disabled'
  });
});

test('swiping a nested operation closes only that drawer and restores order focus', async ({
  page,
  context
}) => {
  test.skip(page.viewportSize()!.width >= 768, 'Swipe dismissal applies only to mobile drawers.');
  await page.goto('/dashboard/orders');
  await page.getByRole('button', { name: 'Відкрити замовлення №1', exact: true }).click();
  const order = page.getByRole('dialog', { name: 'Замовлення №1', exact: true });
  await order.getByRole('tab', { name: 'Матеріали і субпідряд', exact: true }).click();
  const add = order.getByRole('button', { name: 'Додати списання', exact: true });
  await add.click();
  const child = page.getByRole('dialog', { name: 'Нове списання', exact: true });
  await checkPlacement(page, child);
  const handle = (await child.locator('[data-crm-drawer-handle]').boundingBox())!;
  const session = await context.newCDPSession(page);
  const x = handle.x + handle.width / 2,
    y = handle.y + handle.height / 2;
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let step = 1; step <= 10; step++) {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x, y: y + step * 30 }]
    });
    await page.waitForTimeout(20);
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await session.detach();
  await expect(child).toBeHidden();
  await expect(order).toBeVisible();
  await expect(add).toBeFocused();
});

test('command search shares the responsive drawer and closes with Escape', async ({ page }) => {
  await page.goto('/dashboard/inventory');
  await expect(page.getByRole('heading', { name: 'Склад', exact: true })).toBeVisible();
  await page.keyboard.press('ControlOrMeta+k');
  const search = page.getByRole('dialog', { name: 'Пошук розділу', exact: true });
  await checkPlacement(page, search);
  const input = search.getByRole('combobox', { name: 'Пошук розділу', exact: true });
  const firstActive = await input.getAttribute('aria-activedescendant');
  await input.press('ArrowDown');
  await expect(input).not.toHaveAttribute('aria-activedescendant', firstActive!);
  await input.press('ArrowUp');
  await expect(input).toHaveAttribute('aria-activedescendant', firstActive!);
  await input.fill('Склад');
  await page.keyboard.press('Escape');
  await expect(search).toBeHidden();
  await page.keyboard.press('ControlOrMeta+k');
  await expect(search).toBeVisible();
  await input.fill('Замовлення');
  await expect(search.getByText('Склад', { exact: true })).toBeHidden();
  await expect(search.getByText('Замовлення', { exact: true })).toBeVisible();
  await input.press('Enter');
  await expect(page).toHaveURL(/\/dashboard\/orders$/);
});
