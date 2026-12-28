import assert from 'node:assert/strict';
import { expect } from '@playwright/test';
import { pageViolations } from './accessibility.mjs';

export async function checkTreePage({ page, url, modes }) {
  const basic = page.locator('#tree-basic-demo');
  const control = page.locator('#tree-control-demo');
  const custom = page.locator('#tree-custom-demo');
  const selection = page.locator('#tree-selection-demo');
  const permissions = page.locator('#tree-permissions-demo');
  for (const [theme, appearance, density] of modes) {
    for (const width of [1472, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(
        url + `components/tree?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      const reports = basic.getByRole('treeitem', { name: 'Отчёты' });
      await reports.getByRole('button').click();
      await expect(basic.getByRole('status')).toContainText('Выберите');
      await page.keyboard.press('ArrowDown');
      const monthly = basic.getByRole('treeitem', { name: 'За месяц' });
      await expect(monthly).toBeFocused();
      await monthly.press('Enter');
      await expect(basic.getByRole('status')).toContainText('За месяц');
      await expect(monthly).toHaveAttribute('aria-expanded', 'false');
      const parentBox = await reports.boundingBox();
      const childBox = await monthly.boundingBox();
      assert.equal(childBox.x, parentBox.x);
      assert.equal(childBox.width, parentBox.width);
      await monthly.hover({ position: { x: 2, y: childBox.height / 2 } });
      await expect(monthly).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      const chevron = monthly.getByRole('button');
      await chevron.hover();
      await expect(chevron).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(monthly).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await control.getByRole('button', { name: 'Свернуть всё' }).click();
      await expect(control.getByRole('treeitem')).toHaveCount(2);
      await control.getByRole('button', { name: 'Показать МАЗ' }).click();
      await expect(control.getByRole('treeitem', { name: 'МАЗ 5440' })).toBeVisible();
      await custom.getByRole('button', { name: 'Обновить данные' }).click();
      await expect(custom).toContainText('Остановка');
      const group = selection.getByRole('checkbox', { name: 'МАЗ', exact: true });
      await expect(group).toHaveAttribute('aria-checked', 'mixed');
      await group.press('Space');
      await expect(selection.getByRole('status')).toContainText('2');
      await expect(selection.getByRole('checkbox', { name: 'МАЗ 6430' })).toBeChecked();
      await expect(permissions.getByRole('button')).toHaveCount(0);
      const master = permissions.getByRole('switch', { name: 'Мониторинг' });
      const view = permissions.getByRole('switch', { name: 'Просмотр объектов' });
      await permissions.getByText('Мониторинг', { exact: true }).click();
      await expect(view).toBeDisabled();
      await master.press('Space');
      await expect(view).toBeEnabled();
      await expect(view).not.toBeChecked();
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(await pageViolations(page), [], 'Tree accessibility');
    }
  }
}

export async function checkFilePickerPage({ page, url, modes }) {
  const basic = page.locator('#file-picker-basic-demo');
  const list = page.locator('#file-picker-attachments-demo');
  const zone = list.getByRole('button').first();
  const field = page.locator('#file-picker-field-demo');
  const disabled = page.locator('#file-picker-disabled-demo');
  const pickerButton = disabled.locator('button[dsFilePicker]');
  const dropzoneButton = disabled.locator('ds-file-dropzone button');
  const transitionCount = (demo) =>
    demo.getAnimations({ subtree: true }).filter((animation) => animation instanceof CSSTransition)
      .length;
  const choose = async (button, name, key) => {
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser', { timeout: 5000 }),
      key ? button.press(key) : button.click(),
    ]);
    await chooser.setFiles({
      name,
      mimeType: 'application/octet-stream',
      buffer: Buffer.from('ok'),
    });
  };
  for (const [theme, appearance, density] of modes) {
    for (const width of [1472, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(
        url + `components/file-picker?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      await choose(basic.getByRole('button'), 'example.csv', 'Enter');
      await expect(basic.getByRole('status')).toContainText('example.csv');
      await choose(zone, 'first.pdf', 'Space');
      await expect(list.getByRole('listitem')).toHaveCount(1);
      const transfer = await page.evaluateHandle(() => {
        const data = new DataTransfer();
        data.items.add(new File(['ok'], 'second.xlsx'));
        data.items.add(new File(['bad'], 'third.txt'));
        return data;
      });
      try {
        await zone.dispatchEvent('dragover', { dataTransfer: transfer });
        await expect(zone).toContainText('Отпустите');
        await zone.dispatchEvent('drop', { dataTransfer: transfer });
      } finally {
        await transfer.dispose();
      }
      await expect(list.getByRole('alert')).toContainText('third.txt');
      await expect(list.getByRole('listitem')).toHaveCount(1);
      await choose(zone, 'second.xlsx');
      await list.getByRole('button', { name: 'Удалить first.pdf' }).press('Enter');
      const last = list.getByRole('button', { name: 'Удалить second.xlsx' });
      await expect(last).toBeFocused();
      await last.press('Enter');
      await expect(list.getByRole('listitem')).toHaveCount(0);
      await expect(zone).toBeFocused();
      await choose(field.getByRole('button'), 'logo.PNG');
      await expect(field.getByRole('textbox')).toHaveValue('logo.PNG');
      await expect(pickerButton).toBeDisabled();
      await expect(dropzoneButton).toBeDisabled();
      await disabled.getByRole('switch').press('Space');
      await expect(pickerButton).toBeEnabled();
      await expect(dropzoneButton).toBeEnabled();
      // The controls become enabled before their foreground and background colors settle.
      await expect.poll(() => disabled.evaluate(transitionCount)).toBe(0);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(await pageViolations(page), [], 'File picker accessibility');
    }
  }
}

export async function checkTimepickerPage({ page, url, modes }) {
  await page.goto(url + 'components/datepicker');
  await page.getByRole('link', { name: 'пример Datepicker и Timepicker в одной панели' }).click();
  await expect(page).toHaveURL(/components\/timepicker.*#range$/);
  await expect(page.locator('#range')).toBeInViewport();

  const basic = page.locator('#timepicker-basic-demo');
  const range = page.locator('#timepicker-range-demo');
  const panel = range.getByRole('dialog', { name: 'Период отчёта' });
  const trigger = range.getByRole('button', { name: 'Выбрать период' });
  const start = panel.getByRole('group', { name: 'Время начала' });
  const apply = panel.getByRole('button', { name: 'Применить' });
  const result = range.getByRole('status');
  for (const [theme, appearance, density] of modes) {
    for (const width of [1472, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(
        url + `components/timepicker?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      const hours = basic.getByRole('textbox', { name: 'Часы' });
      await expect(hours).toHaveValue('08');
      const field = basic.locator('[data-ds-field]');
      await expect(field).toHaveCSS(
        'height',
        await field.evaluate((el) => getComputedStyle(el).getPropertyValue('--ds-field-h').trim()),
      );
      await hours.press('x');
      await page.keyboard.press('Tab');
      await expect(hours).toHaveValue('08');
      await basic.getByRole('button', { name: 'Очистить' }).click();
      await basic.getByRole('textbox', { name: 'Часы' }).pressSequentially('12');
      await expect(basic.getByRole('textbox', { name: 'Минуты' })).toBeFocused();
      await page.keyboard.type('34');
      await page.keyboard.press('Tab');
      await expect(basic.getByRole('status')).toContainText('45240');
      const seconds = page.locator('#timepicker-seconds-demo');
      const clock = seconds.getByRole('button', { name: 'Выбрать время' });
      await clock.press('Enter');
      await expect(seconds.getByRole('listbox')).toHaveCount(3);
      await expect(
        seconds.getByRole('listbox').first().getByRole('option', { name: '00' }),
      ).toBeFocused();
      await seconds.getByText('Часы', { exact: true }).click();
      await expect(seconds.getByRole('dialog')).toBeFocused();
      await page.keyboard.press('Tab');
      await page.keyboard.press('End');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowUp');
      await expect(seconds.getByRole('status')).toContainText('82919');
      await page.keyboard.press('Escape');
      await expect(clock).toBeFocused();

      const form = page.locator('#timepicker-form-demo');
      await form.getByRole('button', { name: 'Сохранить' }).click();
      await expect(form.getByRole('alert')).toHaveText('Обязательное поле');
      await form.getByRole('textbox').first().fill('07');
      await form.getByRole('button', { name: 'Сохранить' }).click();
      await expect(form.getByRole('status')).toContainText('25200');
      await form.getByRole('textbox').first().clear();
      await form.getByRole('textbox').last().clear();
      await form.getByRole('button', { name: 'Сохранить' }).click();
      await expect(form.getByRole('alert')).toHaveText('Обязательное поле');
      await expect(form.getByRole('status')).toHaveCount(0);

      const states = page.locator('#timepicker-states-demo');
      const entry = states.getByRole('group', { name: 'Время въезда' });
      const exit = states.getByRole('group', { name: 'Время выезда' });
      await expect(entry.locator('[data-ds-field]')).toHaveAttribute('data-ds-field', 'warning');
      await expect(exit.locator('[data-ds-field]')).toHaveAttribute('data-ds-field', 'error');
      await entry.getByRole('textbox').first().fill('08');
      await exit.getByRole('textbox').first().fill('21');
      await expect(states.locator('[data-ds-field="default"]')).toHaveCount(3);

      const original = await result.innerText();
      await trigger.evaluate((el) => el.scrollIntoView({ block: 'start' }));
      await trigger.click();
      await expect(panel.getByRole('grid')).toHaveCount(width === 390 ? 1 : 2);
      await expect(apply).toBeInViewport({ ratio: 1 });
      const innerClock = start.getByRole('button', { name: 'Выбрать время' });
      await innerClock.click();
      await expect(start.getByRole('listbox')).toHaveCount(2);
      await start.getByRole('listbox').first().getByRole('option', { name: '09' }).click();
      await page.keyboard.press('Escape');
      await expect(innerClock).toBeFocused();
      await expect(panel).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(panel).toBeHidden();
      await expect(result).toHaveText(original);

      await trigger.click();
      await expect(start.getByRole('textbox').first()).toHaveValue('08');
      const day = panel.locator('[data-date]').first();
      await day.click();
      await expect(apply).toBeDisabled();
      await day.click();
      await start.getByRole('textbox').first().fill('19');
      await expect(apply).toBeDisabled();
      await start.getByRole('textbox').first().fill('09');
      await expect(apply).toBeEnabled();
      const bounds = await panel.boundingBox();
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width);
      assert.ok(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
      await apply.click();
      await expect(result).toContainText('09:00');
      await expect(trigger).toBeFocused();
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(await pageViolations(page), [], 'Timepicker page accessibility');
    }
  }
}

export async function checkCalendarPage({ page, url, modes }) {
  const single = page.locator('#datepicker-single-demo');
  const double = page.locator('#datepicker-double-demo');
  const field = page.locator('#datepicker-field-demo');
  const panel = field.locator('ds-panel');
  const limits = page.locator('#datepicker-limits-demo');
  const first = page.locator('#datepicker-calendar-demo');
  const range = page.locator('#datepicker-range-demo');
  const sample = page.locator('#datepicker-weeks-demo');
  const rows = sample.locator('tbody tr');
  await page.goto(url + 'components');
  await page.locator('article').getByRole('link', { name: 'Datepicker' }).click();
  await expect(page.locator('h1')).toHaveText('Datepicker');

  for (const [theme, appearance, density] of modes) {
    for (const width of [1472, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(
        url + `components/datepicker?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      await expect(single.locator('ds-calendar')).toBeVisible();
      await single.locator('ds-calendar [tabindex="0"]').press('Enter');
      await expect(single.getByRole('status')).toContainText(/\d{4}-\d{2}-\d{2}/);
      await single.getByRole('button', { name: 'Сбросить' }).click();
      await expect(single.getByRole('status')).toContainText('не выбрана');
      const count = width === 390 ? 1 : 2;
      await expect(double.getByRole('grid')).toHaveCount(count);
      await expect(double.locator('tbody tr')).toHaveCount(6 * count);
      await double.locator('[data-date="2027-01-03"]').click();
      await expect(double.getByRole('status')).toContainText('Выберите вторую дату');
      if (count === 2) {
        await page.setViewportSize({ width: 390, height: 1000 });
        await expect(double.getByRole('grid')).toHaveCount(1);
        await expect(double.locator('[data-date="2027-01-03"]')).toBeFocused();
        await expect(double.getByRole('status')).toContainText('Выберите вторую дату');
        await page.setViewportSize({ width, height: 1000 });
        await expect(double.getByRole('grid')).toHaveCount(2);
      }
      await double.getByRole('button', { name: 'Предыдущий месяц' }).click();
      await double.locator('[data-date="2026-12-30"]').click();
      await expect(double.getByRole('status')).toContainText('2026-12-30 — 2027-01-03');

      const trigger = field.getByRole('button', { name: 'Открыть календарь' });
      await trigger.click();
      await panel.getByRole('button', { name: 'Следующий месяц' }).click();
      const day = panel.locator('[data-date$="-15"]');
      const date = await day.getAttribute('data-date');
      await day.click();
      await panel.getByRole('button', { name: 'Применить' }).click();
      await expect(field.getByRole('textbox')).toHaveValue(date);
      await expect(trigger).toBeFocused();
      for (const cancel of ['Отмена', 'Escape']) {
        await trigger.press('Enter');
        await panel.getByRole('button', { name: 'Следующий месяц' }).click();
        await panel.locator('[data-date$="-16"]').click();
        if (cancel === 'Escape') await page.keyboard.press('Escape');
        else await panel.getByRole('button', { name: 'Отмена' }).click();
        await expect(panel).toBeHidden();
        await expect(field.getByRole('textbox')).toHaveValue(date);
        await trigger.click();
        await expect(panel.locator('td[aria-selected="true"] button')).toHaveAttribute(
          'data-date',
          date,
        );
        await page.keyboard.press('Escape');
        await expect(panel).toBeHidden();
      }

      const fixed = page.locator('#datepicker-fixedStart-demo');
      const last = fixed.locator('[data-date="2026-06-30"]');
      await last.press('ArrowRight');
      await expect(last).toBeFocused();
      await last.press('PageUp');
      await expect(last).toBeFocused();

      await limits.locator('[data-period="2027"]').press('Enter');
      await expect(limits.locator('[data-period="1"]')).toHaveAttribute('aria-disabled', 'true');
      await limits.locator('[data-period="2"]').press('Enter');
      const monday = limits.locator('[data-date="2027-02-01"]');
      await expect(monday).toBeFocused();
      await monday.press('Enter');
      await expect(limits.getByRole('status')).toContainText('2027-02-01');
      await expect(first.getByRole('columnheader').first()).toHaveAccessibleName(/понедельник/i);
      await expect(first.locator('[aria-current="date"]')).toHaveCount(1);
      await first.getByRole('switch').press('Space');
      await expect(first.locator('[aria-current="date"]')).toHaveCount(0);
      await first.getByRole('button', { name: 'Следующий месяц' }).click();
      await expect(first.locator('ds-calendar [tabindex="0"]')).toHaveCount(1);

      await expect(rows).toHaveCount(4);
      await page.evaluate(() => document.fonts.ready);
      const positions = await rows
        .first()
        .locator('button')
        .evaluateAll((buttons) =>
          buttons.map((button) => {
            const number = document.createRange();
            number.selectNodeContents(button.firstChild);
            return number.getBoundingClientRect().top;
          }),
        );
      assert.ok(
        Math.max(...positions) - Math.min(...positions) < 1,
        'Day numbers line up above additional content',
      );
      await sample.getByRole('button', { name: 'апрель' }).click();
      await expect(rows).toHaveCount(5);
      await sample.getByRole('button', { name: 'май' }).click();
      await expect(rows).toHaveCount(6);
      await sample.getByRole('switch').press('Space');
      const full = await sample.locator('table').boundingBox();
      await sample.getByRole('button', { name: 'февраль' }).click();
      await expect(rows).toHaveCount(6);
      const padded = await sample.locator('table').boundingBox();
      assert.equal(padded.height, full.height, 'Fixed weeks preserve grid height');
      await expect(sample.locator('ds-calendar button')).toHaveCount(28);
      await sample.locator('[data-date="2021-02-28"]').press('ArrowRight');
      const march = sample.locator('[data-date="2021-03-01"]');
      await expect(march).toBeFocused();
      await march.press('Enter');
      await expect(march.locator('..')).toHaveAttribute('aria-selected', 'true');

      await expect(range.locator('[data-date="2026-06-13"]')).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      await range.locator('[data-date="2026-06-17"]').click();
      await range.locator('[data-date="2026-06-12"]').click();
      await expect(range.getByRole('status')).toContainText('2026-06-12 — 2026-06-17');
      const working = range.locator('[data-date="2026-06-15"]');
      const weekend = range.locator('[data-date="2026-06-13"]');
      await expect(weekend).toHaveCSS(
        'background-color',
        await working.evaluate((el) => getComputedStyle(el).backgroundColor),
      );
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.ok(
        await page
          .locator('ds-calendar, ds-datepicker, .parameters-table td, .parameters-table th')
          .evaluateAll((grids) => grids.every((grid) => grid.scrollWidth <= grid.clientWidth + 1)),
      );
      assert.deepEqual(await pageViolations(page), [], 'Calendar page accessibility');
    }
  }
}

export async function checkSkeletonPage({ page, url, modes }) {
  const profile = page.locator('#skeleton-profile-demo');
  const shapes = page.locator('#skeleton-shapes-demo');
  const table = page.locator('#skeleton-table-demo');
  await page.goto(url + 'components');
  await page.locator('article').getByRole('link', { name: 'Skeleton', exact: true }).click();
  await expect(page.locator('h1')).toHaveText('Skeleton');
  const lineCount = (selector) =>
    profile
      .locator(selector)
      .evaluate((el) =>
        Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)),
      );
  for (const [theme, appearance, density] of modes) {
    for (const width of [1472, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(
        url + `components/skeleton?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      await expect(page.locator('.example')).toHaveCount(3);
      await page.evaluate(() => document.fonts.ready);
      const circle = shapes.locator('ds-skeleton-block').last();
      await expect(circle).toHaveCSS('border-radius', '50%');
      await expect(circle).toHaveCSS('animation-name', /(?:^|_)ds-pulse$/);
      await shapes.getByRole('switch').press('Space');
      await expect(circle).toHaveCSS('animation-name', 'none');

      const text = profile.locator('ds-skeleton-text.bio');
      await expect(text).toHaveCSS('animation-name', /(?:^|_)ds-pulse$/);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(text).toHaveCSS('animation-name', 'none');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const slider = profile.getByRole('slider');
      if (width === 1472) {
        await expect.poll(() => lineCount('.bio')).toBe(5);
        await expect.poll(() => lineCount('.name')).toBe(1);
      }
      await slider.press('Home');
      await expect.poll(() => lineCount('.bio')).toBe(8);
      await expect.poll(() => lineCount('.name')).toBe(2);
      const toggle = profile.getByRole('switch');
      await toggle.press('Space');
      await expect(profile.locator('.name')).toHaveText('Орлова Анна Александровна');
      await expect(profile.locator('[aria-busy]')).toHaveAttribute('aria-busy', 'false');
      // Real line breaks depend on font metrics. The preview should stay within one line.
      assert.ok(Math.abs((await lineCount('.bio')) - 8) <= 1);
      await expect(toggle).toBeFocused();
      await toggle.press('Space');
      await slider.press('End');
      await expect(text).toBeVisible();
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(await pageViolations(page), [], 'Skeleton page accessibility');
    }
  }

  const retry = table.getByRole('button');
  const rows = table.locator('tbody tr');
  const heights = () => rows.evaluateAll((items) => items.map((row) => row.offsetHeight));
  const ready = await heights();
  await retry.press('Enter');
  await expect(table.getByRole('table')).toHaveAttribute('aria-busy', 'true');
  await expect(table.locator('ds-skeleton-block')).toHaveCount(6);
  assert.deepEqual(await heights(), ready);
  await expect(table.getByRole('status')).toHaveText('Загружено рейсов: 3');
  await expect(table.getByRole('table')).toHaveAttribute('aria-busy', 'false');
  await expect(rows.first()).toContainText('МАЗ 5440');
  await expect(retry).toBeFocused();
  assert.deepEqual(await heights(), ready);
}

export async function checkCardPage({ page, url, modes }) {
  const demo = (id) => page.locator('#card-' + id + '-demo');
  for (const [theme, appearance, density] of modes) {
    const regular = density === 'compact' ? '12px' : '16px';
    const tight = density === 'compact' ? '6px' : '8px';
    for (const width of [1472, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(
        url + `components/card?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      await expect(page.locator('.example')).toHaveCount(5);
      const wrapper = demo('basic');
      const card = wrapper.locator('ds-card');
      await expect(wrapper).toHaveCSS('padding', regular);
      assert.notEqual(
        await wrapper.evaluate((el) => getComputedStyle(el).backgroundColor),
        await card.evaluate((el) => getComputedStyle(el).backgroundColor),
        'The preview must distinguish the card from its background',
      );
      await expect(card).toHaveCSS('padding', regular);
      await expect(card).toHaveCSS('border-radius', '12px');
      await expect(card).toHaveCSS('border-width', '1px');
      await expect(card).toHaveCSS('box-shadow', 'none');
      await expect(card.getByRole('heading', { name: 'Условия доставки' })).toBeVisible();

      const actions = demo('actions');
      const trigger = actions.getByRole('button', { name: 'Назначить водителя' });
      await trigger.press('ArrowDown');
      const driver = page.getByRole('menuitem', { name: 'Андрей Иванов' });
      await expect(driver).toBeFocused();
      await driver.press('Enter');
      await expect(trigger).toBeFocused();
      await expect(actions.getByRole('status')).toContainText('Андрей Иванов');

      const form = demo('form');
      const note = form.getByRole('textbox');
      await note.fill('Встреча у проходной');
      await note.press('Enter');
      await expect(form.getByRole('button', { name: 'Сохранить' })).toBeDisabled();
      await note.fill('Черновик');
      await form.getByRole('button', { name: 'Отменить' }).click();
      await expect(note).toHaveValue('Встреча у проходной');

      const trips = demo('padding');
      const tableCard = trips.locator('ds-card');
      const toggle = trips.getByRole('checkbox');
      const cell = trips.getByRole('cell').first();
      await expect(tableCard).toHaveCSS('padding', tight);
      const inset = await cell.evaluate((td) => getComputedStyle(td).padding);
      await toggle.press('Space');
      await expect(tableCard).toHaveCSS('padding', regular);
      await expect(cell).toHaveCSS('padding', inset);
      await toggle.press('Space');
      await expect(tableCard).toHaveCSS('padding', tight);

      const grid = demo('grid').locator('ds-card');
      await expect(grid).toHaveCount(3);
      const rows = await grid.evaluateAll((cards) =>
        cards.map((item) => item.getBoundingClientRect().top),
      );
      assert.equal(new Set(rows).size, width === 390 ? 3 : 1);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(await pageViolations(page), [], 'Card page accessibility');
    }
  }
}

export async function checkStepperPage({ page, url, modes }) {
  const demo = (id) => page.locator('#stepper-' + id + '-demo');
  for (const [theme, appearance, density] of modes) {
    for (const width of [1472, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(
        url + `components/stepper?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      await expect(page.locator('.example')).toHaveCount(5);
      const basic = demo('basic');
      const route = basic.getByRole('button', { name: 'Маршрут' });
      await expect(basic.getByRole('button', { name: 'Водитель' })).toBeDisabled();
      await route.press('Enter');
      await expect(route).toBeFocused();
      await expect(route).toHaveAttribute('aria-current', 'step');
      await basic.getByRole('button', { name: 'Далее' }).press('Space');
      await expect(basic.locator('[aria-current=step]')).toContainText('Транспорт');

      const report = demo('content');
      await report.getByRole('checkbox').press('Space');
      await report.getByRole('button', { name: 'Проверить' }).click();
      await expect(report.getByRole('status')).toContainText('только поездки');
      await report.getByRole('button', { name: 'Изменить' }).click();
      await expect(report.getByRole('checkbox')).not.toBeChecked();

      const work = demo('vertical');
      const next = work.getByRole('button', { name: 'Далее' });
      await work.getByRole('textbox').fill('Посев ржи');
      await next.press('Enter');
      const area = work.getByRole('spinbutton');
      await expect(area).toBeFocused();
      await area.fill('0');
      await area.press('Tab');
      await expect(next).toBeDisabled();
      await expect(work.getByText('Укажите площадь от 1 га.')).toBeVisible();
      await area.fill('85');
      await next.click();
      await expect(work.getByRole('status')).toHaveText('Посев ржи · 85 га');
      await work.getByRole('button', { name: 'Операция' }).click();
      await expect(work.getByRole('textbox')).toHaveValue('Посев ржи');

      const access = demo('access');
      const check = access.getByRole('button', { name: 'Проверка' });
      await expect(access.getByRole('button', { name: /Файл/ })).toBeDisabled();
      await expect(check).toBeDisabled();
      await access.getByRole('checkbox').press('Space');
      await check.press('Enter');
      await expect(check).toHaveAttribute('aria-current', 'step');

      const progress = demo('progress');
      await expect(progress.locator('ol button:enabled')).toHaveCount(0);
      const list = progress.getByRole('list');
      await expect(list).toHaveAttribute('tabindex', '0');
      await list.press('ArrowRight');
      await expect.poll(() => list.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
      await expect(list).toBeFocused();
      const advance = progress.getByRole('button', { name: 'Следующий этап' });
      await advance.focus();
      for (let i = 0; i < 6; i++) await advance.press('Enter');
      await expect(progress.getByRole('status')).toHaveText('Сохранение');
      await expect(progress.getByRole('button', { name: 'Начать сначала' })).toBeFocused();
      await expect
        .poll(() =>
          progress.locator('ol').evaluate((list) => {
            const step = list.querySelector('[aria-current=step]').getBoundingClientRect();
            const box = list.getBoundingClientRect();
            return step.left >= box.left && step.right <= box.right;
          }),
        )
        .toBe(true);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(await pageViolations(page), [], 'Stepper page accessibility');
    }
  }
}

export async function checkAccordionPage({ page, url, modes }) {
  for (const [theme, appearance, density] of modes) {
    for (const width of [1472, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(
        url + `components/accordion?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      await expect(page.locator('.example')).toHaveCount(7);
      const demo = (id) => page.locator('#accordion-' + id + '-demo');
      const trigger = demo('single').getByRole('button');
      await trigger.press('Enter');
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await trigger.press('Space');
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(trigger).toBeFocused();
      const stops = demo('group').getByRole('button');
      await stops.nth(1).click();
      await expect(stops.first()).toHaveAttribute('aria-expanded', 'false');
      await expect(stops.nth(1)).toHaveAttribute('aria-expanded', 'true');
      const group = demo('multiple');
      const opened = group.locator('[aria-expanded=true]');
      await group.getByRole('button', { name: 'Развернуть всё' }).click();
      await expect(opened).toHaveCount(3);
      await group.getByRole('button', { name: 'Свернуть всё' }).click();
      await expect(opened).toHaveCount(0);
      await expect(demo('disabled').locator('button:disabled')).toHaveCount(2);
      const inbox = demo('header');
      await inbox.getByRole('button', { name: /Входящие/ }).click();
      await inbox.getByRole('button', { name: 'Прочитать все' }).click();
      await expect(inbox.locator('ds-badge')).toHaveText('0');
      const form = demo('form');
      await form.getByRole('textbox').fill('driver@example.com');
      await form.getByRole('button', { name: 'Уведомления о рейсе' }).click();
      await form.getByRole('button', { name: 'Открыть форму' }).click();
      await expect(form.getByRole('textbox')).toHaveValue('driver@example.com');
      const lazy = demo('lazy');
      await expect(lazy.locator('textarea')).toHaveCount(0);
      await lazy.getByRole('button').click();
      await lazy.getByRole('textbox').fill('Черновик');
      await lazy.getByRole('button').click();
      await expect(lazy.getByRole('status')).toHaveText('Поле уже создано');
      await expect(lazy.locator('textarea')).toHaveValue('Черновик');
      await expect(lazy.locator('textarea')).toBeHidden();
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(await pageViolations(page), [], 'Accordion page accessibility');
    }
  }
}

async function checkToastModalMotion(page) {
  const starts = await page.evaluate(async () => {
    const stack = document.querySelector('ds-toast-stack');
    const dialog = document.querySelector('#toast-dialog-demo dialog');
    const starts = [];
    const record = (event) => {
      const expandsSlot =
        event.propertyName === 'grid-template-rows' &&
        event.target.matches('[data-ds-toast-item]:not([data-exiting])');
      if (/(?:^|_)ds-toast-enter$/.test(event.animationName) || expandsSlot) {
        starts.push([
          event.type,
          event.target.querySelector('[data-ds-toast-body]').textContent.trim(),
        ]);
      }
    };
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    const settle = async () => {
      await frame();
      await Promise.allSettled(
        stack.getAnimations({ subtree: true }).map((animation) => animation.finished),
      );
      await frame();
    };
    stack.addEventListener('animationstart', record);
    stack.addEventListener('transitionrun', record);
    try {
      document.querySelector('#toast-duration-demo button[type=submit]').click();
      await settle();
      dialog.showModal();
      await settle();
      dialog.querySelector('button').click();
      stack.querySelector('button').click();
      await settle();
      await settle(); // The report starts its entrance after the previous card finishes its exit.
      dialog.close();
      await settle();
      return starts;
    } finally {
      stack.removeEventListener('animationstart', record);
      stack.removeEventListener('transitionrun', record);
    }
  });
  assert.deepEqual(
    starts.filter(([type]) => type === 'animationstart').map(([, text]) => text),
    ['Проверка очереди', 'Отчёт отправлен.'],
    'Each toast should enter once, including across modal changes',
  );
  assert.deepEqual(
    starts.filter(([type]) => type === 'transitionrun').map(([, text]) => text),
    ['Отчёт отправлен.'],
    'Only a newly promoted toast should expand its slot',
  );
  await expect(page.locator('[data-ds-toast-body]')).toHaveText('Отчёт отправлен.');
  await page.getByRole('button', { name: 'Закрыть уведомление' }).press('Enter');
  await expect(page.locator('[data-ds-toast]')).toHaveCount(0);
}

export async function checkToastPage({ page, url, modes }) {
  for (const [width, reducedMotion] of [
    [390, 'reduce'],
    [1472, 'no-preference'],
  ]) {
    await page.emulateMedia({ reducedMotion });
    await page.setViewportSize({ width, height: 900 });
    for (const [theme, appearance, density] of modes) {
      await page.goto(
        url + `components/toast?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      const parameterTable = page
        .getByRole('region', { name: 'Параметры Toast' })
        .getByRole('table');
      await expect(parameterTable).toBeVisible();
      await expect(
        parameterTable
          .getByRole('row', { name: /durationMs/ })
          .locator('td')
          .nth(1),
      ).toHaveText('3000');
      const overflowingCells = await parameterTable
        .locator('th, td')
        .evaluateAll((cells) =>
          cells
            .filter((cell) => cell.scrollWidth > cell.clientWidth + 1)
            .map((cell) => cell.textContent.trim()),
        );
      assert.deepEqual(overflowingCells, [], 'Текст параметров Toast должен помещаться в ячейках');
      const basic = page.locator('#toast-tones-demo');
      const trigger = basic.getByRole('button', { name: 'Подтвердить сохранение' });
      await trigger.press('Enter');
      const stack = page.locator('ds-toast-stack');
      await expect(stack).toHaveCount(1);
      const card = stack.locator('[data-ds-toast]');
      await expect(card.locator('[data-ds-toast-body]')).toHaveText('Настройки сохранены.');
      await expect(card.locator('[data-ds-toast-icon]')).toHaveText('check_circle');
      await expect(trigger).toBeFocused();
      const box = await card.boundingBox();
      assert.ok(box && box.width <= 520 && Math.abs(box.x + box.width / 2 - width / 2) <= 10);
      assert.ok(box.y + box.height <= 900 && box.y + box.height >= 860);
      const colors = await card.evaluate((el) => {
        const probe = document.createElement('span');
        document.querySelector('#toast-tones-demo').append(probe);
        probe.style.color = 'var(--ds-surface-inverse)';
        const expected = getComputedStyle(probe).color;
        probe.remove();
        return [getComputedStyle(el).backgroundColor, expected];
      });
      assert.equal(colors[0], colors[1]);
      await basic.getByRole('button', { name: 'Сообщить об обновлении' }).press('Enter');
      await trigger.press('Enter');
      await expect(card).toHaveCount(1);
      await card.getByRole('button').press('Enter');
      await expect(card.locator('[data-ds-toast-body]')).toHaveText(
        'Доступна новая версия отчёта.',
      );
      await card.getByRole('button').press('Enter');
      await expect(card.locator('[data-ds-toast-body]')).toHaveText('Настройки сохранены.');
      await card.getByRole('button').press('Enter');
      await expect(trigger).toBeFocused();
      const queue = page.locator('#toast-queue-demo');
      const addBatch = queue.getByRole('button', { name: 'Добавить три уведомления в очередь' });
      const editor = page.locator('#toast-duration-demo');
      await editor.getByRole('textbox', { name: 'Текст сообщения' }).fill('Проверка очереди');
      await editor.getByRole('spinbutton', { name: 'Время показа, мс' }).fill('0');
      await editor.getByRole('combobox').click();
      await page.getByRole('option', { name: 'danger' }).click();
      // Hover pauses a toast. Park the pointer outside the stack for the timed scenarios.
      await page.mouse.move(1, 1);
      await addBatch.press('Enter');
      const visible = stack.locator('[data-ds-toast-body]');
      const batch = [
        'Маршрут сохранён.',
        'В отчёте есть пропуски.',
        'Не удалось обновить расписание.',
      ];
      await expect(visible).toHaveText(batch);
      await expect(stack).toHaveAttribute('data-position', 'top-right');
      await expect(async () => {
        const bounds = await card.first().boundingBox();
        assert.ok(
          bounds &&
            bounds.y >= 16 &&
            bounds.y < 60 &&
            Math.abs(width - bounds.x - bounds.width - 16) <= 2,
        );
      }).toPass({ timeout: 2000 });
      const icons = stack.locator('[data-ds-toast-icon]');
      await expect(icons).toHaveText(['check_circle', 'warning', 'error']);
      await editor.getByRole('button', { name: 'Показать уведомление' }).press('Enter');
      await expect(visible).toHaveText(batch);
      // Capture the same click frame, before a short transition could finish on a busy runner.
      const firstItem = stack.locator('[data-ds-toast-item]').first();
      const retainedDuringExit = await firstItem.evaluate((item) => {
        item.getBoundingClientRect();
        item.querySelector('button').click();
        return item.isConnected && item.dataset.exiting === 'true';
      });
      assert.equal(retainedDuringExit, reducedMotion === 'no-preference');
      await expect(visible).toHaveText([batch[1], batch[2]]);
      await expect(stack).toHaveAttribute('data-position', 'top-right');
      await expect(visible).toHaveText(['Проверка очереди']);
      await expect(stack).toHaveAttribute('data-position', 'bottom-center');
      await expect(icons).toHaveText(['error']);
      await card.getByRole('button').press('Enter');
      await expect(card).toHaveCount(0);
      const open = page.getByRole('button', { name: 'Открыть диалог' });
      await open.press('Enter');
      const dialog = page.getByRole('dialog');
      const send = dialog.getByRole('button', { name: 'Отправить отчёт' });
      await send.press('Enter');
      const local = dialog.locator('[data-ds-toast]');
      await expect(local.locator('[data-ds-toast-body]')).toHaveText('Отчёт отправлен.');
      await expect(dialog.locator('ds-toast-stack:popover-open')).toBeVisible();
      await expect(async () => {
        const bounds = await dialog.boundingBox();
        const toast = await local.boundingBox();
        assert.ok(bounds && toast && toast.y > bounds.y + bounds.height);
        assert.ok(Math.abs(toast.x + toast.width / 2 - width / 2) <= 2);
        assert.ok(Math.abs(toast.y + toast.height - (900 - 24)) <= 2);
      }).toPass({ timeout: 2000 });
      const dismiss = local.getByRole('button', { name: 'Закрыть уведомление' });
      await expect(send).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(dialog.getByRole('button', { name: 'Закрыть диалог' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(dismiss).toBeFocused();
      await dismiss.press('Enter');
      await expect(local).toHaveCount(0);
      await expect(send).toBeFocused();
      await send.press('Enter');
      await dismiss.click(); // Hit-testing must reach the toast above the modal backdrop.
      await expect(local).toHaveCount(0);
      await page.mouse.move(1, 1);
      await send.press('Enter');
      await dialog.getByRole('button', { name: 'Закрыть диалог' }).press('Enter');
      await expect(open).toBeFocused();
      await expect(page.locator('#site-toasts [data-ds-toast-body]')).toHaveText(
        'Отчёт отправлен.',
      );
      await open.press('Enter');
      await expect(local).toBeVisible();
      if (theme === 'DEFAULT' && appearance === 'light')
        assert.deepEqual(await pageViolations(page), []);
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(visible).toHaveCount(0);
      if (theme === 'DEFAULT' && appearance === 'light')
        assert.deepEqual(await pageViolations(page), []);
    }
  }
  const editor = page.locator('#toast-duration-demo');
  const duration = editor.getByRole('spinbutton', { name: 'Время показа, мс' });
  const show = editor.getByRole('button', { name: 'Показать уведомление' });
  const message = page.locator('#site-toasts [data-ds-toast-body]');
  await checkToastModalMotion(page);
  await duration.fill('800');
  await show.press('Enter');
  await expect(message).toHaveText('Проверка очереди');
  await expect(message).toHaveCount(0, { timeout: 2500 });
  await duration.fill('0');
  await show.press('Enter');
  await page.getByRole('link', { name: 'Компоненты', exact: true }).first().click();
  await expect(editor).toHaveCount(0);
  await expect(message).toHaveText('Проверка очереди');
  await page.getByRole('button', { name: 'Закрыть уведомление' }).press('Enter');
  await page.emulateMedia({ reducedMotion: null });
}

export async function checkBannerPage({ page, url, modes }) {
  for (const width of [390, 1472]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [theme, appearance, density] of modes) {
      await page.goto(
        url + `components/banner?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      const tones = page.locator('#banner-tones-demo ds-banner');
      await expect(tones).toHaveCount(4);
      for (const [index, tone] of ['info', 'success', 'warning', 'danger'].entries()) {
        const colors = await tones.nth(index).evaluate((banner, tone) => {
          const sample = document.createElement('span');
          banner.append(sample);
          sample.style.color = 'var(--ds-' + tone + '-bg)';
          const expected = getComputedStyle(sample).color;
          sample.remove();
          return [getComputedStyle(banner).backgroundColor, expected];
        }, tone);
        assert.equal(colors[0], colors[1]);
      }
      await expect(page.locator('#banner-custom-demo ds-banner > ds-icon')).toHaveCount(0);
      await expect(page.locator('#banner-custom-demo').getByRole('listitem')).toHaveCount(2);
      const actions = page.locator('#banner-actions-demo');
      await actions.getByRole('button', { name: 'Выбрать 90 дней' }).press('Enter');
      await expect(actions.locator('ds-banner')).toHaveCount(0);
      await expect(actions.getByRole('button', { name: 'Выбрать год' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(actions.locator('ds-banner')).toBeVisible();
      const dismiss = page.locator('#banner-dismiss-demo');
      const close = dismiss.getByRole('button', { name: 'Скрыть сообщение о слоях' });
      const heading = await dismiss.getByText('Обновление карты', { exact: true }).boundingBox();
      const button = await close.boundingBox();
      assert.ok(
        heading &&
          button &&
          heading.y < button.y + button.height &&
          button.y < heading.y + heading.height,
      );
      await close.press('Enter');
      await expect(dismiss.locator('ds-banner')).toHaveCount(0);
      await expect(dismiss.getByRole('button', { name: 'Показать сообщение' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(dismiss.locator('ds-banner')).toBeVisible();
      const announce = page.locator('#banner-announce-demo');
      await expect(announce.getByRole('status')).toContainText('Соединение установлено');
      await announce.getByRole('radio', { name: 'Срочное' }).check();
      await announce.getByRole('button', { name: 'Прервать соединение' }).press('Enter');
      await expect(announce.getByRole('alert')).toContainText('Соединение потеряно');
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      );
      assert.deepEqual(await pageViolations(page), []);
    }
  }
}

export async function checkTooltipPage({ page, url, modes }) {
  for (const width of [390, 1472]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [theme, appearance, density] of modes) {
      await page.goto(
        url + `components/tooltip?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      const demo = page.locator('#tooltip-button-demo');
      const button = demo.getByRole('button', { name: 'Запомнить вид' });
      await button.focus();
      const tip = page.getByRole('tooltip');
      await expect(tip).toBeVisible();
      await expect(button).toHaveAccessibleDescription(
        'Сохранить набор столбцов для следующих сеансов',
      );
      await button.press('Escape');
      await expect(tip).toBeHidden();
      await button.press('Enter');
      await expect(demo.getByRole('status')).toHaveText('Вид сохранён');

      const zoom = page.getByRole('button', { name: 'Увеличить масштаб' });
      await zoom.hover();
      await tip.hover();
      await expect(tip).toHaveText('Увеличить на 25 процентных пунктов');
      await zoom.click();
      await expect(page.locator('#tooltip-icon-demo [role="status"]')).toHaveText('Масштаб: 125%');

      const link = page.locator('#tooltip-placement-demo a');
      await link.scrollIntoViewIfNeeded();
      await link.focus();
      const bounds = await tip.boundingBox();
      assert.ok(bounds && bounds.x >= 0 && bounds.x + bounds.width <= width);
      if (width === 390) assert.ok(bounds.x < (await link.boundingBox()).x);
      if (theme === 'DEFAULT' && appearance === 'light')
        assert.deepEqual(await pageViolations(page), []);
    }
  }
}

/** Public component pages: behaviour and documentation, independent of shell smoke checks. */
export async function checkIconPage({ page, url, modes }) {
  for (const width of [1472, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [theme, appearance, density] of modes) {
      await page.goto(
        url + `components/icon?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      await expect(page.locator('h1')).toHaveText('Icon');
      await expect(page.locator('.example')).toHaveCount(5);
      await expect(page.locator('.example aurora-code-block details[open]')).toHaveCount(0);
      await expect(page.locator('body')).toHaveAttribute('data-ds-appearance', 'light');
      for (const demo of await page.locator('.demo').all()) {
        await expect(demo).toHaveAttribute('data-ds-theme', theme);
        await expect(demo).toHaveAttribute('data-ds-appearance', appearance);
        await expect(demo).toHaveAttribute('data-ds-density', density);
      }
      const headings = await page
        .locator('article h2[id], article h3[id]')
        .evaluateAll((elements) =>
          elements.map((heading) => {
            const copy = heading.cloneNode(true);
            copy.querySelectorAll('aurora-heading-anchor').forEach((anchor) => anchor.remove());
            return copy.textContent ?? '';
          }),
        );
      await expect(page.locator('.page-contents a')).toHaveText(headings.map((s) => s.trim()));
      await expect(page.locator('section[aria-labelledby="parameters"] tbody tr')).toHaveCount(4);
      await expect(page.locator('section[aria-labelledby="tokens"] tbody tr')).toHaveCount(4);
      await page.evaluate(() => document.fonts.ready);

      const decorative = page.locator('#basic-demo ds-icon');
      await expect(decorative).toHaveAttribute('aria-hidden', 'true');
      assert.equal(await decorative.getAttribute('role'), null);
      assert.equal(await decorative.getAttribute('tabindex'), null);
      await expect(page.getByRole('img', { name: 'Доступ ограничен', exact: true })).toBeVisible();

      const actualSizes = await page.locator('#sizes-demo ds-icon').evaluateAll((icons) =>
        icons.map((icon) => ({
          width: getComputedStyle(icon).width,
          height: getComputedStyle(icon).height,
          glyph: getComputedStyle(icon.querySelector('span')).fontSize,
        })),
      );
      const expected = density === 'compact' ? [12, 14, 18, 20] : [14, 16, 20, 24];
      assert.deepEqual(
        actualSizes,
        expected.map((size) => ({ width: `${size}px`, height: `${size}px`, glyph: `${size}px` })),
      );
      for (const icon of await page.locator('#color-demo ds-icon').all()) {
        assert.equal(
          await icon.evaluate((el) => getComputedStyle(el).color),
          await icon.evaluate((el) => getComputedStyle(el.parentElement).color),
        );
      }

      const direction = page.locator('#rotation-demo .row > ds-icon');
      await expect(direction).toHaveAttribute('aria-label', 'Направление: 45°');
      const turn = page.getByRole('button', { name: 'Повернуть на 45°', exact: true });
      await turn.focus();
      await page.keyboard.press('Enter');
      await expect(direction).toHaveAttribute('aria-label', 'Направление: 90°');
      await expect(page.locator('#rotation-demo output')).toHaveText('Курс: 90°');
      await expect(turn).toBeFocused();
      assert.equal(
        await direction.evaluate((el) => getComputedStyle(el).transform),
        'matrix(0, 1, -1, 0, 0, 0)',
      );
      for (let step = 0; step < 6; step++) await turn.click();
      await expect(direction).toHaveAttribute('aria-label', 'Направление: 0°');
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
        'Component page must keep table/code overflow inside their containers',
      );
      assert.deepEqual(await pageViolations(page), [], 'Icon page accessibility');
    }
  }
  await page.setViewportSize({ width: 1472, height: 1000 });
  await page.goto(url + 'components/icon#rotation');
  await expect(page.locator('#rotation')).toBeFocused();
  await expect(page.locator('.page-contents a[aria-current="location"]')).toHaveText('Поворот');
}

export async function checkLabelPages({ page, url, modes }) {
  for (const width of [390, 1472]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [theme, appearance, density] of modes) {
      const settings = `?theme=${theme}&appearance=${appearance}&density=${density}`;
      await page.goto(url + 'components/badge' + settings);
      const demo = page.locator('#badge-counters-demo');
      const inbox = demo.locator('sup ds-badge');
      const bell = demo.getByRole('button', { name: /Прочитать уведомления/ });
      await expect(inbox).toHaveText('3');
      const overlay = demo.locator('.notification ds-badge');
      await expect(overlay).toBeVisible();
      const [buttonBox, badgeBox] = await Promise.all([bell.boundingBox(), overlay.boundingBox()]);
      const corner = buttonBox.x + buttonBox.width;
      assert.ok(badgeBox.x < corner && corner < badgeBox.x + badgeBox.width);
      assert.ok(badgeBox.y < buttonBox.y && buttonBox.y < badgeBox.y + badgeBox.height);
      await bell.press('Enter');
      await expect(inbox).toHaveText('0');
      await expect(demo.locator('.notification ds-badge')).toHaveCount(0);
      await demo.getByRole('button', { name: 'Добавить уведомление' }).click();
      await expect(bell).toHaveAccessibleName(/Непрочитанных: 1$/);
      assert.deepEqual(await pageViolations(page), [], 'Badge page accessibility');

      await page.goto(url + 'components/chip-list' + settings);
      const recipients = page.locator('#chip-list-removal-demo');
      if (width === 390) {
        const tops = await recipients
          .getByRole('listitem')
          .evaluateAll((items) => items.map((item) => item.offsetTop));
        assert.ok(new Set(tops).size > 1, 'Recipients should wrap across rows on mobile');
      }
      await recipients.getByRole('button', { name: 'Удалить Диспетчеры' }).press('Space');
      await expect(recipients.getByRole('status')).toHaveText('Получателей: 2');
      await expect(
        recipients.getByRole('button', { name: 'Удалить Служба эксплуатации' }),
      ).toBeFocused();
      await recipients.getByRole('button', { name: 'Вернуть получателей' }).click();
      await expect(recipients.getByRole('listitem')).toHaveCount(3);
      assert.deepEqual(await pageViolations(page), [], 'Chip list page accessibility');
    }
  }
}

export async function checkTabsPage({ page, url, modes }) {
  for (const width of [390, 1472]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [theme, appearance, density] of modes) {
      await page.goto(
        url + `components/tabs?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      const period = page.locator('#tabs-period-demo');
      await expect(period).toHaveAttribute('data-ds-density', density);
      await expect(period).toHaveAttribute('data-ds-theme', theme);
      await expect(period).toHaveAttribute('data-ds-appearance', appearance);
      await expect(period.getByRole('tab', { name: 'Год' })).toBeDisabled();
      await period.getByRole('tab', { name: 'День' }).click();
      await expect(period.getByRole('status')).toContainText('12');

      const details = page.locator('#tabs-details-demo');
      const note = details.getByRole('tab', { name: 'Заметка' });
      await note.click();
      await details.getByRole('textbox').fill('Проверить маршрут');
      await note.press('Home');
      await expect(details.getByRole('tabpanel')).toContainText('Объект 104');
      await details.getByRole('tab', { name: 'Сведения' }).press('End');
      await expect(details.getByRole('textbox')).toHaveValue('Проверить маршрут');

      const mail = page.locator('#tabs-mail-demo');
      const inbox = mail.getByRole('tab', { name: /Входящие/ });
      await expect(inbox).toHaveAccessibleName(/2 непрочитано/);
      await mail.getByRole('button', { name: /Отметить прочитанным: Подтверждён/ }).click();
      await expect(inbox).toHaveAccessibleName(/1 непрочитано/);
      const alerts = mail.getByRole('tab', { name: /Оповещения/ });
      await alerts.click();
      await mail.getByRole('button', { name: /Отметить прочитанным: Изменено/ }).click();
      await expect(alerts).toHaveAccessibleName('Оповещения');
      const undo = mail.getByRole('button', { name: /Вернуть в непрочитанные: Изменено/ });
      await expect(undo).toBeFocused();
      await undo.press('Enter');
      await expect(alerts).toHaveAccessibleName(/1 непрочитано/);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        true,
      );
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  try {
    const mail = page.locator('#tabs-mail-demo');
    await mail.getByRole('tab', { name: /Входящие/ }).click();
    await expect(mail.locator('.indicator')).toHaveCSS('transition-duration', '0s');
    assert.deepEqual(await pageViolations(page), []);
  } finally {
    await page.emulateMedia({ reducedMotion: null });
  }
}

export async function checkButtonPage({ page, url, modes }) {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [1472, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [theme, appearance, density] of modes) {
      await page.goto(
        url + `components/button?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      await expect(page.locator('h1')).toHaveText('Button');
      await expect(page.locator('.example')).toHaveCount(8);
      await expect(page.locator('.example aurora-code-block details[open]')).toHaveCount(0);
      await expect(page.locator('body')).toHaveAttribute('data-ds-appearance', 'light');
      for (const demo of await page.locator('.demo').all()) {
        await expect(demo).toHaveAttribute('data-ds-theme', theme);
        await expect(demo).toHaveAttribute('data-ds-appearance', appearance);
        await expect(demo).toHaveAttribute('data-ds-density', density);
      }
      const headings = await page
        .locator('article h2[id], article h3[id]')
        .evaluateAll((elements) =>
          elements.map((heading) => {
            const copy = heading.cloneNode(true);
            copy.querySelectorAll('aurora-heading-anchor').forEach((anchor) => anchor.remove());
            return copy.textContent ?? '';
          }),
        );
      await expect(page.locator('.page-contents a')).toHaveText(headings.map((s) => s.trim()));
      await expect(page.locator('#button-tones-demo button')).toHaveCount(7);
      await page.evaluate(() => document.fonts.ready);

      const basic = page.getByRole('button', { name: 'Выполнить действие', exact: true });
      await basic.focus();
      await page.keyboard.press('Space');
      await expect(page.locator('#button-basic-demo [role="status"]')).toHaveText('Нажатий: 1');
      await expect(basic).toHaveAttribute('type', 'button');

      const onlyIcons = page.locator('#button-icons-demo button[aria-label]');
      await expect(onlyIcons).toHaveCount(3);
      for (const button of await onlyIcons.all()) {
        const geometry = await button.evaluate((el) => {
          const style = getComputedStyle(el);
          const size = el.getAttribute('data-ds-size');
          return {
            width: el.getBoundingClientRect().width,
            height: el.getBoundingClientRect().height,
            expected: parseFloat(
              style.getPropertyValue(size === 'md' ? '--ds-control-h' : '--ds-control-h-' + size),
            ),
            padding: style.paddingLeft,
          };
        });
        assert.equal(geometry.width, geometry.expected);
        assert.equal(geometry.height, geometry.expected);
        assert.equal(geometry.padding, '0px');
        await expect(button.locator('ds-icon')).toHaveAttribute('aria-hidden', 'true');
      }
      await page.getByRole('button', { name: 'Добавить запись: md', exact: true }).click();
      await expect(page.locator('#button-icons-demo [role="status"]')).toHaveText(
        'Действий выполнено: 1',
      );

      const disabled = page.getByRole('button', { name: 'Выполнить', exact: true });
      await expect(disabled).toBeDisabled();
      await disabled.evaluate((el) => el.click());
      await expect(page.locator('#button-disabled-demo [role="status"]')).toHaveText(
        'Выполнено: 0',
      );
      await page.getByRole('button', { name: 'Разрешить действие', exact: true }).click();
      await disabled.click();
      await expect(page.locator('#button-disabled-demo [role="status"]')).toHaveText(
        'Выполнено: 1',
      );

      const save = page.getByRole('button', { name: 'Сохранить изменения', exact: true });
      const before = await save.boundingBox();
      const now = await page.evaluate(() => Date.now());
      await page.clock.pauseAt(now + 60_000);
      await save.click();
      await expect(save).toHaveAttribute('aria-busy', 'true');
      await expect(save).toHaveAttribute('aria-disabled', 'true');
      // ARIA marks loading as unavailable, while the native button keeps focus.
      assert.equal(await save.evaluate((el) => el.disabled), false);
      const during = await save.boundingBox();
      assert.equal(during.width, before.width);
      assert.equal(during.height, before.height);
      await save.evaluate((el) => el.click());
      await expect(page.locator('#button-loading-demo')).toContainText('Запущено операций: 1');
      await page.clock.runFor(2000);
      await page.clock.resume();
      await expect(page.locator('#button-loading-demo p[role="status"]')).toHaveText(
        'Изменения сохранены.',
      );
      await expect(save).not.toHaveAttribute('aria-busy', 'true');

      const field = page.getByRole('textbox', { name: 'Название объекта', exact: true });
      await field.fill('Проверка');
      await page.getByRole('button', { name: 'Обычное действие', exact: true }).click();
      await expect(page.locator('#button-form-demo [role="status"]')).toContainText(
        'форма не отправлена',
      );
      await page.getByRole('button', { name: 'Отправить', exact: true }).click();
      await expect(page.locator('#button-form-demo [role="status"]')).toHaveText(
        'Отправлено: Проверка',
      );
      await field.fill('');
      await field.press('Tab');
      await expect(page.locator('#button-form-demo [dsError]')).toHaveText('Обязательное поле.');
      await expect(field).toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator('#button-form-demo form')).toHaveJSProperty('noValidate', true);
      await expect(page.locator('aurora-article-layout')).not.toHaveAttribute('title');
      await page.getByRole('button', { name: 'Отправить', exact: true }).click();
      await expect(field).toBeFocused();
      await page.getByRole('button', { name: 'Сбросить', exact: true }).click();
      await expect(field).toHaveValue('Новый объект');
      await expect(page.locator('#button-form-demo [dsError]')).toHaveCount(0);
      await expect(field).not.toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator('#button-form-demo [role="status"]')).toHaveText('Форма сброшена.');
      for (const button of await page.locator('#button-layout-demo button').all()) {
        assert.equal(await button.evaluate((el) => el.scrollWidth <= el.clientWidth), true);
      }
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(await pageViolations(page), [], 'Button page accessibility');
    }
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1472, height: 1000 });
}

export async function checkFabPage({ page, url, modes }) {
  for (const width of [1472, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [theme, appearance, density] of modes) {
      await page.goto(
        url + 'components/fab?theme=' + theme + '&appearance=' + appearance + '&density=' + density,
      );
      await expect(page.locator('h1')).toHaveText('FAB');
      await expect(page.locator('.example')).toHaveCount(5);
      await expect(page.locator('.example details[open]')).toHaveCount(0);
      for (const demo of await page.locator('.demo').all()) {
        await expect(demo).toHaveAttribute('data-ds-theme', theme);
        await expect(demo).toHaveAttribute('data-ds-appearance', appearance);
        await expect(demo).toHaveAttribute('data-ds-density', density);
      }
      const sizes = page.locator('#fab-sizes-demo button');
      for (let index = 0; index < 3; index++) {
        const box = await sizes.nth(index).boundingBox();
        assert.equal(box.width, [40, 48, 56][index]);
        assert.equal(box.height, box.width);
      }
      const round = page.locator('#fab-basic-demo button').first();
      await round.focus();
      await expect(page.getByRole('tooltip')).toHaveText('Добавить объект');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('tooltip')).toBeHidden();
      await page.keyboard.press('Enter');
      await expect(page.locator('#fab-basic-demo [role="status"]')).toHaveText(
        'Добавлено объектов: 1',
      );
      const long = page.locator('#fab-tooltip-demo button');
      await long.focus();
      await expect(page.getByRole('tooltip')).toHaveText(
        'Добавить новый объект в выбранную группу',
      );
      await expect(long).toHaveAccessibleName('Добавить новый объект в выбранную группу');
      assert.equal(
        await long.locator('[data-ds-fab-label]').evaluate((el) => el.scrollWidth > el.clientWidth),
        true,
      );
      await page.keyboard.press('Escape');
      const save = page.locator('#fab-states-demo button').first();
      const before = await save.boundingBox();
      await save.click();
      await expect(save).toHaveAttribute('aria-busy', 'true');
      assert.equal((await save.boundingBox()).width, before.width);
      await expect(page.locator('#fab-states-demo p[role="status"]')).toHaveText(
        'Изменения сохранены.',
      );
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(await pageViolations(page), [], 'FAB page accessibility');
    }
  }
  await page.setViewportSize({ width: 1472, height: 1000 });
}

export async function checkCheckboxPage({ page, url, modes }) {
  for (const width of [1472, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [theme, appearance, density] of modes) {
      await page.goto(
        url +
          'components/checkbox?theme=' +
          theme +
          '&appearance=' +
          appearance +
          '&density=' +
          density,
      );
      await expect(page.locator('h1')).toHaveText('Checkbox');
      await expect(page.locator('.example')).toHaveCount(7);
      for (const demo of await page.locator('.demo').all()) {
        await expect(demo).toHaveAttribute('data-ds-theme', theme);
        await expect(demo).toHaveAttribute('data-ds-appearance', appearance);
        await expect(demo).toHaveAttribute('data-ds-density', density);
      }
      const basic = page.locator('#checkbox-basic-demo input');
      await expect(basic).toBeChecked();
      await page.locator('#checkbox-basic-demo .description').click();
      await expect(basic).not.toBeChecked();
      await basic.focus();
      await page.keyboard.press('Space');
      await expect(basic).toBeChecked();
      await page.keyboard.press('Enter');
      await expect(basic).toBeChecked();
      const all = page.locator('#checkbox-tree-demo input').first();
      await expect(all).toHaveAttribute('aria-checked', 'mixed');
      await all.click();
      await expect(all).toBeChecked();
      await expect(page.locator('#checkbox-tree-demo [role="status"]')).toHaveText(
        'Выбрано объектов: 4 из 4.',
      );
      await page
        .locator('#checkbox-tree-demo')
        .getByRole('checkbox', { name: 'МАЗ 5440', exact: true })
        .uncheck();
      await expect(all).toHaveAttribute('aria-checked', 'mixed');
      const input = page.locator('#checkbox-forms-demo input').first();
      await input.check();
      await expect(page.locator('#checkbox-forms-demo code').first()).toContainText('true');
      await page
        .locator('#checkbox-forms-demo')
        .getByRole('button', { name: 'Сбросить форму', exact: true })
        .click();
      await expect(input).not.toBeChecked();
      const align = page.locator('#checkbox-alignment-demo .control');
      for (const control of await align.all()) {
        const centers = await control.evaluate((el) => {
          const mark = el.querySelector('.mark').getBoundingClientRect();
          const text = el.querySelector('.text')?.getBoundingClientRect();
          return text ? Math.abs(mark.top + mark.height / 2 - text.top - text.height / 2) : 0;
        });
        assert.ok(centers < 1, 'mark is centered against the whole text block');
      }
      const label = await align.last().boundingBox();
      const outer = await page.locator('#checkbox-alignment-demo').boundingBox();
      if (outer.x + outer.width - 24 > label.x + label.width + 8) {
        const before = await align.last().locator('input').isChecked();
        await page.mouse.click(outer.x + outer.width - 24, label.y + label.height / 2);
        assert.equal(
          await align.last().locator('input').isChecked(),
          before,
          'empty row area must not toggle',
        );
      }
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(await pageViolations(page), [], 'Checkbox page accessibility');
    }
  }
  await page.setViewportSize({ width: 1472, height: 1000 });
}

export async function checkSpinnerPage({ page, url, modes }) {
  // Install before Angular loads so Zone.js observes the test timers.
  await page.clock.install();
  for (const width of [1472, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [theme, appearance, density] of modes) {
      await page.goto(
        url +
          'components/spinner?theme=' +
          theme +
          '&appearance=' +
          appearance +
          '&density=' +
          density,
      );
      await expect(page.locator('h1')).toHaveText('Spinner');
      await expect(page.locator('.example')).toHaveCount(6);
      for (const demo of await page.locator('.demo').all()) {
        await expect(demo).toHaveAttribute('data-ds-theme', theme);
        await expect(demo).toHaveAttribute('data-ds-appearance', appearance);
        await expect(demo).toHaveAttribute('data-ds-density', density);
      }
      const sizes = await page.locator('#spinner-sizes-demo ds-spinner').evaluateAll((items) =>
        items.map((el) => {
          const rect = el.getBoundingClientRect();
          return [rect.width, rect.height];
        }),
      );
      assert.deepEqual(sizes, [
        [16, 16],
        [20, 20],
        [32, 32],
        [48, 48],
      ]);
      const refresh = page.locator('#spinner-basic-demo button');
      const now = await page.evaluate(() => Date.now());
      await page.clock.pauseAt(now + 60_000);
      await refresh.click();
      await expect(page.locator('#spinner-basic-demo ds-spinner')).toHaveAccessibleName(
        'Обновление отчёта',
      );
      await expect(page.locator('#spinner-basic-demo [aria-busy]')).toHaveAttribute(
        'aria-busy',
        'true',
      );
      await expect(refresh).toBeFocused();
      await page.clock.runFor(1500);
      await expect(page.locator('#spinner-basic-demo p[role="status"]')).toHaveText(
        'Обновление завершено.',
      );
      await expect(page.locator('#spinner-basic-demo ds-spinner')).toHaveCount(0);
      const retry = page.locator('#spinner-retry-demo button');
      await retry.click();
      await page.clock.runFor(1200);
      await expect(page.locator('#spinner-retry-demo p[role="status"]')).toContainText(
        'Не удалось',
      );
      await expect(retry).toHaveText('Повторить загрузку');
      await retry.click();
      await page.clock.runFor(1200);
      await expect(page.locator('#spinner-retry-demo p[role="status"]')).toHaveText(
        'Отчёт загружен.',
      );
      await expect(retry).toBeFocused();
      const long = page.getByRole('button', { name: 'Длинная операция · 1500 ms', exact: true });
      await long.click();
      const delayed = page.locator('#spinner-delay-demo ds-spinner');
      await page.clock.runFor(499);
      await expect(delayed.locator('[data-ds-spinner-ring]')).toHaveCount(0);
      await page.clock.runFor(1);
      await expect(delayed).toHaveRole('status');
      await page.clock.runFor(1000);
      await expect(delayed).toHaveCount(0);
      await page.clock.resume();
      const decorative = page.locator('#spinner-accessibility-demo [role="status"] ds-spinner');
      await expect(decorative).toHaveAttribute('aria-hidden', 'true');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const ring = page.locator('#spinner-sizes-demo [data-ds-spinner-ring]').first();
      await expect(ring).toHaveCSS('animation-name', /(?:^|_)ds-spin$/);
      assert.equal(
        await page
          .locator('#spinner-sizes-demo [data-ds-spinner-intro]')
          .first()
          .evaluate((el) => getComputedStyle(el).animationName),
        'none',
      );
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(await pageViolations(page), [], 'Spinner page accessibility');
    }
  }
  await page.setViewportSize({ width: 1472, height: 1000 });
}

// Page composition and real-browser behaviour complement the colocated TestBed specs.
export async function checkFormFieldPage({ page, url, modes }) {
  for (const width of [1472, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [theme, appearance, density] of modes) {
      await page.goto(
        url +
          'components/form-field?theme=' +
          theme +
          '&appearance=' +
          appearance +
          '&density=' +
          density,
      );
      await expect(page.locator('h1')).toHaveText('Form field');
      await expect(page.locator('.example')).toHaveCount(7);
      const plain = page.locator('#field-basic-demo input');
      await expect(plain).toHaveAccessibleName('Название объекта');
      await plain.fill('Тест');
      await expect(page.locator('#field-basic-demo [role="status"]')).toContainText('Тест');
      const owner = page.locator('#field-states-demo input');
      await page
        .locator('#field-states-demo')
        .getByRole('button', { name: 'Только чтение', exact: true })
        .click();
      await expect(owner).toHaveJSProperty('readOnly', true);
      await expect(owner).toBeEnabled();
      await page
        .locator('#field-states-demo')
        .getByRole('button', { name: 'Недоступно', exact: true })
        .click();
      await expect(owner).toBeDisabled();
      await expect(page.locator('#field-states-demo .ds-field-shell')).toHaveAttribute(
        'data-ds-field-disabled',
        '',
      );
      await page
        .locator('#field-validation-demo')
        .getByRole('button', { name: 'Сохранить', exact: true })
        .click();
      const validated = page.locator('#field-validation-demo input');
      await expect(validated).toHaveAttribute('aria-invalid', 'true');
      await expect(validated).toBeFocused();
      await expect(page.locator('#field-validation-demo [dsError]')).toHaveText(
        'Обязательное поле.',
      );
      await validated.fill('Новый объект');
      await expect(validated).not.toHaveAttribute('aria-invalid', 'true');
      const textarea = page.locator('#field-textarea-demo textarea');
      await textarea.evaluate((el) => {
        el.style.height = '2000px';
      });
      const size = await textarea.evaluate((el) => ({
        height: el.getBoundingClientRect().height,
        line: parseFloat(getComputedStyle(el).lineHeight),
      }));
      assert.ok(Math.abs(size.height - size.line * 8) < 1, 'Textarea must stop at eight lines');
      await page.locator('#field-textarea-demo button').click();
      await expect(page.locator('#field-textarea-demo [dsHint]')).toHaveCount(0);
      await expect(page.locator('#field-textarea-demo textarea')).toHaveAttribute(
        'aria-invalid',
        'true',
      );
      const reserved = page.locator('#field-spacing-demo .field-grid ds-form-field').nth(1);
      const before = await reserved.boundingBox();
      await page
        .locator('#field-spacing-demo')
        .getByRole('button', { name: 'Схлопывать пустой label', exact: true })
        .click();
      await expect(reserved.locator('.ds-field-label-row')).toHaveCount(0);
      assert.ok((await reserved.boundingBox()).height < before.height);
      const model = page.locator('#field-ng-model-demo input');
      const modelDemo = page.locator('#field-ng-model-demo');
      await model.fill('');
      await expect(modelDemo.locator('[dsError]')).toHaveCount(0);
      await model.press('Tab');
      await expect(modelDemo.locator('[dsError]')).toHaveText('Обязательное поле.');
      await expect(model).toHaveAttribute('aria-invalid', 'true');
      await expect(modelDemo.locator('[dsHint]')).toHaveCount(0);
      await model.fill('Компания');
      await expect(modelDemo.locator('[dsError]')).toHaveCount(0);
      await expect(model).not.toHaveAttribute('aria-invalid', 'true');
      await expect(modelDemo.locator('[dsHint]')).toBeVisible();
      await expect(page.locator('#field-ng-model-demo p')).toContainText('Компания');
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        false,
      );
      assert.deepEqual(await pageViolations(page), [], 'Form field page accessibility');
    }
  }
  await page.setViewportSize({ width: 1472, height: 1000 });
}
