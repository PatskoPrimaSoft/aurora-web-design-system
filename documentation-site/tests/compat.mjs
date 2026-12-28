import assert from 'node:assert/strict';
import { chromium, firefox, webkit, expect } from '@playwright/test';
import { createSiteFixture } from './fixture.mjs';

for (const engine of [chromium, firefox, webkit]) {
  const fixture = await createSiteFixture(engine);
  try {
    const { page, url, modes, errors } = await fixture.openSession();
    for (const [theme, appearance, density] of modes) {
      const params = new URLSearchParams({ theme, appearance, density });
      await page.goto(url + 'components/menu/?' + params);
      const menu = page.locator('#menu-basic-demo');
      for (const [key, value] of params)
        await expect(menu).toHaveAttribute('data-ds-' + key, value);
      const trigger = menu.getByRole('button', { name: 'Период' });
      await trigger.press('ArrowDown');
      await expect(menu.getByRole('menuitemradio', { name: 'Сегодня' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(trigger).toBeFocused();
      await expect(menu.getByRole('status')).toContainText('Сегодня');
      await trigger.press('ArrowDown');
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(url + 'components/select/?' + params);
      const select = page.locator('#select-basic-demo');
      const field = select.getByRole('combobox');
      await field.click();
      await page.getByRole('option', { name: 'Легковые', exact: true }).click();
      await expect(select.getByRole('status')).toContainText('Легковые');
      await expect(field).toHaveAttribute('aria-expanded', 'false');
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        'horizontal overflow at 390px',
      );

      const form = page.locator('#select-forms-demo');
      const submit = form.getByRole('button', { name: 'Сохранить' });
      const format = form.getByRole('combobox');
      const error = form.getByText('Выберите формат отчёта.', { exact: true });
      await submit.click();
      await expect(error).toBeVisible();
      await format.click();
      await page.getByRole('option', { name: 'CSV', exact: true }).click();
      await expect(error).toBeHidden();
      await submit.click();
      await expect(form.getByRole('status')).toHaveText('Отправлено: csv');
      await form.getByRole('button', { name: 'Сбросить' }).click();
      await expect(form.getByRole('status')).toHaveText('Форма сброшена.');
      await expect(format).toContainText('Выберите формат');
      await page.setViewportSize({ width: 1472, height: 1000 });
    }
    assert.deepEqual(errors, []);
    console.log('documentation-site: menu and select passed in ' + engine.name());
  } finally {
    await fixture.close();
  }
}
