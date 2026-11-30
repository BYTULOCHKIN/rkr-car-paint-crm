import { expect, test, type Locator } from '@playwright/test';

test.use({ hasTouch: true, deviceScaleFactor: 3 });
test.beforeEach(async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'This suite measures bottom drawer motion.');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
});

interface MotionFrame {
  y: number;
  width: number;
  x: number;
  translate: string;
  scale: string;
  animated: boolean;
}

/** Measure the first inserted frame as well as the rendered transition, not just its end state. */
async function recordMotion(trigger: Locator, title: string): Promise<MotionFrame[]> {
  return trigger.evaluate(async (button, title) => {
    const frames: MotionFrame[] = [];
    function sample(): void {
      const popup = [
        ...document.querySelectorAll<HTMLElement>('[data-crm-responsive-overlay]')
      ].find(
        (element) =>
          document.getElementById(element.getAttribute('aria-labelledby') ?? '')?.textContent ===
          title
      );
      if (!popup) return;
      const style = getComputedStyle(popup),
        box = popup.getBoundingClientRect();
      frames.push({
        y: box.y,
        width: box.width,
        x: box.x,
        translate: style.translate,
        scale: style.scale,
        animated: popup
          .getAnimations()
          .some(
            (animation) =>
              animation instanceof CSSTransition && animation.transitionProperty === 'transform'
          )
      });
    }
    let inserted = false;
    const observer = new MutationObserver(() => {
      if (!inserted) {
        sample();
        inserted = frames.length > 0;
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const start = performance.now();
    (button as HTMLElement).click();
    while (performance.now() - start < 800) {
      await new Promise(requestAnimationFrame);
      sample();
    }
    observer.disconnect();
    return frames;
  }, title);
}

function expectMobileGeometry(frames: MotionFrame[], width: number): void {
  expect(frames.length).toBeGreaterThan(3);
  for (const frame of frames) {
    expect(Math.abs(frame.x)).toBeLessThan(1);
    expect(Math.abs(frame.width - width)).toBeLessThan(1);
    expect(['none', '0px']).toContain(frame.translate);
    expect(['none', '1']).toContain(frame.scale);
  }
}

function expectSlideIn(frames: MotionFrame[], width: number, height: number): void {
  expectMobileGeometry(frames, width);
  expect(frames[0].y).toBeGreaterThanOrEqual(height - 2);
  expect(frames.some((frame) => frame.animated)).toBe(true);
  const finalY = frames.at(-1)!.y;
  expect(
    frames.filter((frame) => frame.y > finalY + 2 && frame.y < height - 2).length
  ).toBeGreaterThan(2);
  for (let index = 1; index < frames.length; index++) {
    expect(frames[index].y).toBeLessThanOrEqual(frames[index - 1].y + 2);
  }
}

test('stock drawer starts below the screen and slides up and down without desktop translation or scaling', async ({
  page
}) => {
  await page.goto('/dashboard/inventory');
  const trigger = page.getByRole('button', { name: 'Нова позиція', exact: true });
  await expect(trigger).toBeVisible();
  const frames = await recordMotion(trigger, 'Нова складська позиція');
  const { width, height } = page.viewportSize()!;
  expectSlideIn(frames, width, height);
  const popup = page.getByRole('dialog', { name: 'Нова складська позиція' });
  const closing = await recordMotion(
    popup.getByRole('button', { name: 'Закрити діалог', exact: true }),
    'Нова складська позиція'
  );
  expectMobileGeometry(closing, width);
  for (let index = 1; index < closing.length; index++) {
    expect(closing[index].y).toBeGreaterThanOrEqual(closing[index - 1].y - 2);
  }
  await expect(popup).toBeHidden();
});

test('initially open order and nested operation both animate from below the viewport', async ({
  page
}) => {
  await page.goto('/dashboard/orders');
  const open = page.getByRole('button', { name: 'Відкрити замовлення №1', exact: true });
  await expect(open).toBeVisible();
  const { width, height } = page.viewportSize()!;
  expectSlideIn(await recordMotion(open, 'Замовлення №1'), width, height);
  const order = page.getByRole('dialog', { name: 'Замовлення №1', exact: true });
  await order.getByRole('tab', { name: 'Матеріали і субпідряд', exact: true }).click();
  expectSlideIn(
    await recordMotion(
      order.getByRole('button', { name: 'Додати списання', exact: true }),
      'Нове списання'
    ),
    width,
    height
  );
});

test('settings also slide in vertically at the upper mobile breakpoint', async ({ page }) => {
  await page.setViewportSize({ width: 767, height: 844 });
  await page.goto('/dashboard/inventory');
  const open = page.getByRole('button', { name: 'Налаштування', exact: true });
  await expect(open).toBeVisible();
  expectSlideIn(await recordMotion(open, 'Налаштування'), 767, 844);
});
