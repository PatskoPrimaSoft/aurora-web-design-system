import { test, expect } from '@playwright/test';
import { buildDist } from '../../../tools/build.js';

test('standalone fields and all keyboard controls share the token focus outline', async ({ page }) => {
  const { styles } = buildDist();
  await page.setContent(`<style>${styles}</style><button>Start</button>
    <input aria-label="Text"><textarea aria-label="Notes"></textarea><select aria-label="Choice"><option>One</option></select>
    <input type="range" aria-label="Scale"><input type="checkbox" aria-label="Check"><input type="radio" aria-label="Radio">
    <div role="slider" tabindex="0" aria-label="Custom scale"></div><div role="radio" tabindex="0" aria-checked="false">Custom radio</div>
    <a href="#end">Link</a><button disabled>Disabled</button>`);
  for (const label of ['Text', 'Notes', 'Choice']) {
    const field = page.getByLabel(label, { exact: true });
    await field.click();
    await expect(field).toHaveCSS('outline-style', 'solid');
    await expect(field).toHaveCSS('outline-width', '2px');
    await expect(field).toHaveCSS('outline-offset', '2px');
  }
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  for (const name of ['Text', 'Notes', 'Choice', 'Scale', 'Check', 'Radio', 'Custom scale']) {
    await page.keyboard.press('Tab');
    const control = page.getByLabel(name, { exact: true });
    await expect(control).toBeFocused();
    await expect(control).toHaveCSS('outline-width', '2px');
    await expect(control).toHaveCSS('outline-offset', '2px');
  }
  await page.keyboard.press('Tab');
  await expect(page.getByRole('radio', { name: 'Custom radio' })).toHaveCSS('outline-offset', '2px');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link')).toHaveCSS('outline-width', '2px');
});

test('fields show a solid focus outline on click and Tab while buttons use keyboard focus', async ({ page }) => {
  const { styles } = buildDist();
  for (const [theme, appearance, density] of [['DEFAULT', 'light', 'cozy'], ['DEFAULT', 'dark', 'compact'], ['RED2', 'light', 'cozy'], ['RED2', 'dark', 'compact']]) {
    await page.setContent(`<style>${styles}</style><main data-ds-theme="${theme}" data-ds-appearance="${appearance}" data-ds-density="${density}">
      <button>Action</button>
      ${['default', 'error', 'warning'].map(state => `<div data-ds-field="${state}"><input aria-label="${state}" style="outline:none;border:none"></div>`).join('')}
    </main>`);
    const button = page.getByRole('button');
    await button.click();
    await expect(button).not.toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('textbox', { name: 'default', exact: true })).toBeFocused();
    await expect(page.locator('[data-ds-field="default"]')).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Shift+Tab');
    await expect(button).toHaveCSS('outline-style', 'solid');
    for (const state of ['default', 'error', 'warning']) {
      const field = page.locator(`[data-ds-field="${state}"]`);
      const before = await field.boundingBox();
      await field.locator('input').click();
      await expect(field).toHaveCSS('outline-style', 'solid');
      await expect(field).toHaveCSS('outline-width', '2px');
      await expect(field).toHaveCSS('outline-offset', '2px');
      await expect(field).toHaveCSS('box-shadow', 'none');
      expect(await field.boundingBox()).toEqual(before);
      const colors = await field.evaluate((el, state) => {
        const css = getComputedStyle(el);
        const probe = document.createElement('span');
        el.append(probe);
        probe.style.color = 'var(--ds-focus-color)';
        const focus = getComputedStyle(probe).color;
        probe.style.color = `var(--ds-${state === 'error' ? 'danger-solid' : state === 'warning' ? 'warning-solid' : 'brand'})`;
        const border = getComputedStyle(probe).color;
        probe.remove();
        return { outline: css.outlineColor, focus, border: css.borderTopColor, expectedBorder: border };
      }, state);
      expect(colors.outline).toBe(colors.focus);
      expect(colors.border).toBe(colors.expectedBorder);
    }
  }
});
