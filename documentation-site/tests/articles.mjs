import assert from 'node:assert/strict';
import { expect } from '@playwright/test';
import { pageViolations } from './accessibility.mjs';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { parseFragment } from 'parse5';

export async function checkArticles({ root, page, url, modes }, selectedPages) {
  const migratedFoundations = [
    ['colors', 'DsNeutrals', 'Нейтральные цвета'],
    ['shape', 'DsShape', 'Форма и глубина'],
    ['spacing', 'DsSpacing', 'Отступы и группировка'],
    ['breakpoints', 'DsBreakpoints', 'Адаптивность и брейкпоинты'],
    ['appearance', 'DsAppearance', 'Светлый и тёмный режим'],
    ['density', 'DsDensity', 'Плотность интерфейса'],
    ['hover', 'DsHover', 'Наведение и нажатие'],
    ['focus', 'DsFocus', 'Фокус'],
    ['iconography', 'DsIconography', 'Иконографика'],
    ['status', 'DsStatus', 'Цвета статусов'],
    ['motion', 'DsMotion', 'Анимация и переходы'],
    ['accessibility', 'DsAccessibility', 'Доступность'],
    ['content', 'DsContent', 'Тексты интерфейса'],
    ['layout', 'DsLayout', 'Сетка и компоновка'],
    ['sorting', 'DsSortingMenu', 'Сортировка вне таблицы'],
    ['themes', 'DsBrandThemes', 'Цветовые темы'],
    ['theme-colors', 'DsBrandPick', 'Подбор цветов темы'],
    ['charts', 'DsCharts', 'Цвета и оформление графиков'],
    ['logo', 'BrandLogoLockup', 'Логотип бренда'],
  ];
  if (selectedPages) {
    for (const slug of selectedPages) {
      assert.ok(
        migratedFoundations.some(([name]) => name === slug),
        'Unknown article: ' + slug,
      );
    }
  }
  const pages = selectedPages
    ? migratedFoundations.filter(([slug]) => selectedPages.includes(slug))
    : migratedFoundations;
  let lightContrast;
  for (const [slug, sourceId, title] of pages) {
    const original = readFileSync(
      join(root, 'design-system/components', sourceId, 'preview.html'),
      'utf8',
    );
    const main = original.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1];
    const headings = [...main.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((match) => match[1]);
    const supplementalHeadings = [
      ...readFileSync(
        join(root, 'design-system/components', sourceId, 'README.md'),
        'utf8',
      ).matchAll(/^## (.+)$/gm),
    ].map((match) => match[1].trim());
    const originalParagraphs = [];
    const textOf = (node) =>
      node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(textOf).join('');
    const collectParagraphs = (node) => {
      if (node.tagName === 'p') originalParagraphs.push(textOf(node));
      for (const child of node.childNodes ?? []) collectParagraphs(child);
    };
    collectParagraphs(parseFragment(main));
    for (const [theme, appearance, density] of modes) {
      await page.goto(
        url + `foundations/${slug}?theme=${theme}&appearance=${appearance}&density=${density}`,
      );
      await expect(page.locator('h1')).toHaveText(title);
      await expect(page.locator('aurora-article-layout')).not.toHaveAttribute('title');
      const touching = await page
        .locator('section > p + ds-card, article ds-card + p, section > p + aurora-code-block')
        .evaluateAll((blocks) =>
          blocks
            .filter((block) => {
              const previous = block.previousElementSibling;
              return (
                block.offsetWidth &&
                previous.offsetWidth &&
                block.getBoundingClientRect().top <= previous.getBoundingClientRect().bottom
              );
            })
            .map((block) => block.id || block.parentElement.getAttribute('aria-labelledby')),
        );
      assert.deepEqual(touching, [], `Missing space between article blocks on ${slug}`);
      const related = page.locator('section[aria-labelledby="дальше"] > ul');
      if (await related.count()) {
        assert.equal(await related.evaluate((el) => getComputedStyle(el).paddingLeft), '40px');
        for (const item of await related.locator(':scope > li').all()) {
          assert.equal(await item.evaluate((el) => getComputedStyle(el).marginTop), '0px');
        }
      }
      // The generated anchor icon is service content, not part of the section title.
      await expect
        .poll(() =>
          page.locator('article h2').evaluateAll((elements) =>
            elements.map((heading) => {
              const copy = heading.cloneNode(true);
              copy.querySelectorAll('aurora-heading-anchor').forEach((anchor) => anchor.remove());
              return copy.textContent.trim().replace(/\s+/g, ' ');
            }),
          ),
        )
        .toEqual([...headings, ...supplementalHeadings]);
      const codeSection = page.locator(
        'section[aria-labelledby="' +
          supplementalHeadings[0].toLowerCase().replaceAll(' ', '-') +
          '"]',
      );
      assert.equal(await codeSection.evaluate((el) => getComputedStyle(el).marginTop), '40px');
      assert.equal(await codeSection.evaluate((el) => getComputedStyle(el).paddingTop), '32px');
      if (slug === 'colors') {
        const selection = page.locator('#interaction-demo');
        const select = selection.getByRole('button', { name: 'МАЗ 5440', exact: true });
        await expect(select).toHaveAttribute('aria-pressed', 'false');
        await select.hover();
        await expect(selection.getByRole('status')).toContainText('Наведение');
        await page.mouse.down();
        await expect(selection.getByRole('status')).toContainText('Нажатие');
        await page.mouse.up();
        await expect(select).toHaveAttribute('aria-pressed', 'true');
        await select.focus();
        await page.keyboard.press('Space');
        await expect(select).toHaveAttribute('aria-pressed', 'false');
        await expect(selection.getByRole('status')).toContainText(
          'Фокус с клавиатуры или указателя',
        );
        await expect(selection.getByRole('button', { name: 'Недоступный объект' })).toBeDisabled();
        const checkbox = page
          .locator('#checkbox-demo')
          .getByRole('checkbox', { name: 'Показывать треки', exact: true });
        await expect(checkbox).not.toBeChecked();
        await checkbox.check();
        await expect(checkbox).toBeChecked();
        await expect(page.locator('#checkbox-demo')).not.toHaveAttribute(
          'data-migration-placeholder',
        );
        assert.ok(
          (await page.locator('section[aria-labelledby="usage"]').textContent()).includes(
            '--ds-fg-disabled;',
          ),
          'No whitespace may separate the token and its semicolon',
        );
      }
      const migratedText = (await page.locator('article').textContent()).replace(/\s/g, '');
      // Copy is adapted for Angular; preserve the token contract, not legacy React API wording.
      const documentedTokens = new Set(
        originalParagraphs.flatMap((paragraph) => paragraph.match(/--ds-[a-z][a-z0-9-]*/g) ?? []),
      );
      for (const token of documentedTokens)
        assert.ok(migratedText.includes(token), `${slug}: documented token must remain: ${token}`);
      assert.doesNotMatch(
        migratedText,
        /React|DsAppHeader|DsUserMenu|DsPageLayout|DsFilterMenu|DsIconButton|onApply|onClear/,
        `${slug}: do not expose legacy API or promise unapproved components`,
      );
      await expect(page.locator('[data-migration-placeholder]')).toHaveCount(0);
      assert.equal(await page.locator('iframe').count(), 0);
      await page.evaluate(() => document.fonts.ready);
      if (slug === 'colors') {
        await expect(page.locator('#contrast-values td')).toHaveCount(12);
        const ratio = await page.locator('[data-contrast="fg/surface"]').textContent();
        if (appearance === 'light') lightContrast = ratio;
        else {
          assert.notEqual(ratio, lightContrast, 'Contrast must reflect the selected appearance');
          await expect(page.locator('[data-contrast="fg-subtle/surface-raised"]')).toHaveAttribute(
            'data-passes',
            'false',
          );
        }
        await page.locator('.reference-details').first().locator('summary').focus();
        await page.keyboard.press('Enter');
        await expect(page.locator('.palette li')).toHaveCount(13);
        await expect(page.locator('.palette li').first()).toBeVisible();
        await page.locator('.reference-details').nth(1).locator('summary').click();
        await expect(page.locator('#alpha-values .alpha-row')).toHaveCount(7);
      } else if (slug === 'shape') {
        const layers = page.locator('section[aria-labelledby="depth"]');
        for (const [label, fragment] of [
          ['Очередь уведомлений', 'queue'],
          ['поверх диалога', 'dialog-example'],
        ]) {
          const target = new URL(
            'components/toast' + new URL(page.url()).search + '#' + fragment,
            url,
          );
          await expect(layers.getByRole('link', { name: label, exact: true })).toHaveAttribute(
            'href',
            target.pathname + target.search + target.hash,
          );
        }
        const viewport = page.getByRole('region', { name: 'Объекты', exact: true });
        const header = page.locator('#scroll-objects');
        await expect(header).toHaveCSS('box-shadow', 'none');
        await viewport.press('End');
        await expect(header).not.toHaveCSS('box-shadow', 'none');
        await viewport.press('Home');
        await expect(header).toHaveCSS('box-shadow', 'none');
        const example = page.locator('#ready-interface');
        const card = example.locator('ds-card');
        const actions = card.getByRole('button', { name: 'Действия', exact: true });
        await actions.press('Enter');
        await example.getByRole('menuitem', { name: 'Показать маршрут' }).press('Enter');
        await expect(card.getByRole('status')).toHaveText('Маршрут: Минск — Брест');
        await expect(actions).toBeFocused();
        const checkbox = page
          .locator('#component-shapes')
          .getByRole('checkbox', { name: 'Показывать треки', exact: true });
        await checkbox.focus();
        await page.keyboard.press('Space');
        await expect(checkbox).toBeChecked();
        await expect(page.locator('#component-shapes button[dsButton]')).toHaveText(
          'Кнопка · 8 px',
        );
        await expect(page.locator('#component-shapes')).not.toHaveAttribute(
          'data-migration-placeholder',
        );
        await page.locator('#radius-reference summary').focus();
        await page.keyboard.press('Enter');
        await expect(page.locator('#radius-values li')).toHaveCount(7);
        const circle = await page
          .locator('#radius-values li')
          .last()
          .locator('.swatch')
          .boundingBox();
        assert.equal(circle.width, 64, 'Circle radius sample must keep its original width');
        assert.equal(circle.height, 64, 'Circle radius sample must have equal sides');
        await page.locator('#shadow-reference summary').click();
        await expect(page.locator('#shadow-values li')).toHaveCount(5);
        const code = codeSection.locator('aurora-code-block code');
        await expect(code.nth(0)).toContainText('<ds-card>');
        await expect(code.nth(0)).toContainText('[dsMenuTrigger]="actions"');
        await expect(code.nth(1)).toContainText('border-radius: var(--ds-radius-lg)');
      }
      if (
        ['spacing', 'breakpoints', 'hover', 'focus', 'status', 'layout', 'sorting'].includes(slug)
      ) {
        // These examples inherit the page settings. Comparisons with fixed modes are checked separately.
        const cards = page.locator('article ds-card[data-ds-theme]');
        await expect(cards.first()).toBeVisible();
        await expect(cards.first()).toHaveCSS('padding', density === 'compact' ? '12px' : '16px');
        for (const scene of await cards.or(page.locator('#state-comparison')).all()) {
          await expect(scene).toHaveAttribute('data-ds-theme', theme);
          await expect(scene).toHaveAttribute('data-ds-appearance', appearance);
          await expect(scene).toHaveAttribute('data-ds-density', density);
        }
      }
      if (slug === 'spacing' || slug === 'breakpoints') {
        if (slug === 'breakpoints') {
          const migration = page.getByRole('link', { name: 'Решения по миграции', exact: true });
          const target = new URL('migration/breakpoints' + new URL(page.url()).search, url);
          await expect(migration).toHaveAttribute('href', target.pathname + target.search);
          const example = page.locator('#layout-example');
          await example.getByRole('button', { name: 'Две колонки', exact: true }).click();
          await expect(example.locator('.workspace')).toHaveAttribute('data-layout', 'wide');
          await expect(example.locator('.workspace')).toHaveCSS(
            'grid-template-columns',
            /\d+(?:\.\d+)?px \d+(?:\.\d+)?px/,
          );
          await example.getByRole('button', { name: 'Volvo FH16', exact: true }).click();
          await expect(example.locator('.object-details h3')).toHaveText('Volvo FH16');
          await example.getByRole('button', { name: 'Обновить', exact: true }).click();
          await expect(example.getByRole('status')).toHaveText('Данные Volvo FH16 обновлены.');
          await example.getByRole('button', { name: 'Одна колонка', exact: true }).click();
          await expect(example.locator('.workspace')).toHaveAttribute('data-layout', 'narrow');
          assert.equal(
            await page
              .locator('h2[id="пример-кода"]')
              .evaluate((el) => getComputedStyle(el).marginTop),
            '32px',
          );
        }
        const reference = page.locator(
          slug === 'spacing'
            ? 'section[aria-labelledby="для-разработчика"] > details'
            : '#breakpoints-reference',
        );
        await expect(reference).not.toHaveAttribute('open');
        await reference.locator('summary').focus();
        await page.keyboard.press('Enter');
        await expect(reference).toHaveAttribute('open');
        await expect(reference.locator('tbody tr')).toHaveCount(slug === 'spacing' ? 4 : 6);
        if (slug === 'spacing') {
          const form = page.locator('[data-spacing-form]');
          const groupedGap = await form.evaluate((el) => getComputedStyle(el).rowGap);
          await page
            .getByRole('button', { name: 'Всё на одинаковом расстоянии', exact: true })
            .click();
          assert.notEqual(await form.evaluate((el) => getComputedStyle(el).rowGap), groupedGap);
          await expect(reference.locator('aurora-code-block code')).toContainText(
            'gap: var(--ds-gap-xl)',
          );
        } else {
          await expect(page.locator('aurora-code-block code').first()).toContainText(
            '@media (min-width: 960px)',
          );
        }
      }
      if (slug === 'appearance' || slug === 'density') {
        const reference = page.locator('#' + slug + '-reference');
        await expect(reference).not.toHaveAttribute('open');
        await reference.locator('summary').focus();
        await page.keyboard.press('Enter');
        await expect(reference).toHaveAttribute('open');
        const ready = page.locator('#ready-interface');
        await expect(ready).toHaveAttribute('data-ds-theme', theme);
        await expect(ready).toHaveAttribute('data-ds-appearance', appearance);
        await expect(ready).toHaveAttribute('data-ds-density', density);
        const samples = page.locator(
          '#' + (slug === 'appearance' ? 'mode' : 'density') + '-comparison > *',
        );
        await expect(samples).toHaveCount(2);
        for (let i = 0; i < 2; i++) {
          await expect(samples.nth(i)).toHaveAttribute('data-ds-theme', theme);
          await expect(samples.nth(i)).toHaveAttribute(
            'data-ds-appearance',
            slug === 'appearance' ? ['light', 'dark'][i] : appearance,
          );
          await expect(samples.nth(i)).toHaveAttribute(
            'data-ds-density',
            slug === 'density' ? ['cozy', 'compact'][i] : density,
          );
        }
        if (slug === 'density') {
          await expect(reference.locator('tbody tr')).toHaveCount(5);
          await expect(reference.locator('tbody tr').first()).toContainText('36');
          await expect(reference.locator('tbody tr').first()).toContainText('30');
          const cozy = samples.nth(0);
          const compact = samples.nth(1);
          await expect(cozy.locator('tbody tr').first()).toHaveCSS('height', '44px');
          await expect(compact.locator('tbody tr').first()).toHaveCSS('height', '34px');
          await cozy.getByRole('textbox', { name: 'Поиск объекта' }).fill('Volvo');
          await expect(compact.locator('tbody tr td:first-child')).toHaveText(['Volvo FH16']);
          await compact.getByRole('button', { name: 'Сбросить' }).click();
          await cozy.getByRole('button', { name: 'Скорость, км/ч' }).press('Enter');
          await expect(
            compact.getByRole('columnheader', { name: 'Скорость, км/ч' }),
          ).toHaveAttribute('aria-sort', 'ascending');
          for (const sample of [cozy, compact]) {
            await expect(sample.locator('tbody tr td:first-child')).toHaveText([
              'Volvo FH16',
              'Renault T',
              'ГАЗ Next',
              'МАЗ 5440',
            ]);
          }
        } else {
          const cards = samples.locator('ds-card');
          await expect(cards).toHaveCount(2);
          await cards.first().getByRole('textbox', { name: 'Маршрут' }).fill('Минск — Витебск');
          await expect(cards.last().getByRole('textbox', { name: 'Маршрут' })).toHaveValue(
            'Минск — Витебск',
          );
          assert.notEqual(
            await samples.nth(0).evaluate((el) => getComputedStyle(el).backgroundColor),
            await samples.nth(1).evaluate((el) => getComputedStyle(el).backgroundColor),
            'Comparison must keep distinct light and dark surfaces',
          );
        }
      }
      if (slug === 'hover' || slug === 'focus') {
        const reference = page.locator('#' + slug + '-reference');
        await expect(reference).not.toHaveAttribute('open');
        await reference.locator('summary').focus();
        await page.keyboard.press('Enter');
        await expect(reference).toHaveAttribute('open');
        await expect(reference.locator('tbody tr')).toHaveCount(slug === 'hover' ? 2 : 3);
        if (slug === 'hover') {
          const action = page.locator('#ready-interface');
          await action.getByRole('button', { name: 'Сохранить', exact: true }).click();
          await expect(action.locator('[role="status"]')).toHaveText('Изменения сохранены.');
          await action.getByRole('button', { name: 'Отмена', exact: true }).click();
          await expect(action.locator('[role="status"]')).toHaveText('Изменения отменены.');
          await expect(
            action.getByRole('button', { name: 'Недоступно', exact: true }),
          ).toBeDisabled();
          await expect(page.locator('#state-comparison .state-label')).toHaveText([
            'Обычно',
            'Наведение',
            'Нажатие',
          ]);
          const states = page.locator('#state-comparison .state-sample');
          await expect(states).toHaveCount(3);
          const images = await states.evaluateAll((elements) =>
            elements.map((el) => getComputedStyle(el).backgroundImage),
          );
          assert.equal(images[0], 'none');
          assert.notEqual(images[1], images[0]);
          assert.notEqual(images[1], images[2]);
          await expect(page.locator('#state-comparison button')).toHaveCount(0);
        } else {
          const demo = page.locator('#keyboard-navigation');
          const objects = demo.getByRole('tab', { name: 'Объекты', selected: true });
          await expect(demo.getByRole('tabpanel')).toHaveText('Объект МАЗ 5440');
          await objects.press('ArrowRight');
          const events = demo.getByRole('tab', { name: 'События', selected: true });
          await expect(events).toBeFocused();
          const panel = demo.getByRole('tabpanel', { name: 'События' });
          await expect(panel).toHaveText('Последнее сообщение — 14:32');
          await events.press('Tab');
          await expect(panel).toBeFocused();
          await panel.press('Tab');
          const trigger = demo.getByRole('button', { name: 'Действия' });
          await expect(trigger).toBeFocused();
          await trigger.press('ArrowDown');
          const menu = page.getByRole('menu', { name: 'Действия' });
          await expect(menu.getByRole('menuitem', { name: 'Экспортировать' })).toBeFocused();
          await page.keyboard.press('Escape');
          await expect(trigger).toBeFocused();
          await trigger.press('Enter');
          await page.keyboard.press('ArrowDown');
          await expect(menu.getByRole('menuitem', { name: 'Копировать' })).toBeFocused();
          await page.keyboard.press('Enter');
          await expect(demo.getByRole('status')).toHaveText('Выбрано копирование.');
          await expect(trigger).toBeFocused();
          await expect(events).toHaveAttribute('aria-selected', 'true');
        }
      }
      if (slug === 'shape') {
        const centres = await page.locator('#component-shapes .component-row').evaluate((el) =>
          ['ds-checkbox', 'button', '.ds-field-shell'].map((selector) => {
            const rect = el.querySelector(selector).getBoundingClientRect();
            return rect.y + rect.height / 2;
          }),
        );
        assert.ok(
          centres.every((value) => Math.abs(value - centres[0]) < 1),
          'Control centres must align',
        );
        const focusButton = page.locator('#focus-demo button[dsButton]');
        await focusButton.focus();
        await expect(focusButton).toBeFocused();
      }
      if (slug === 'iconography') {
        const directions = page.locator('section[aria-labelledby="map"]');
        await expect(directions.getByText('Север · 0°')).toBeVisible();
        await expect(directions.getByText('Восток · 90°')).toBeVisible();
        assert.deepEqual(
          await directions
            .locator('ds-icon[name="navigation"]')
            .evaluateAll((icons) => icons.map((icon) => icon.style.transform)),
          ['rotate(0deg)', 'rotate(90deg)'],
        );
        for (const id of ['correct-example', 'incorrect-example']) {
          const example = page.locator('#' + id);
          await example.getByRole('button', { name: 'Удалить объект', exact: true }).click();
          await expect(example.locator('[role="status"]')).toContainText('удаление объекта');
          await example.getByRole('button', { name: 'Удалить объект', exact: true }).click();
          await expect(example.locator('[role="status"]')).toHaveCount(0);
        }
        const action = page.getByRole('button', {
          name: 'Показать пояснение настроек',
          exact: true,
        });
        const explanation = page.locator('#icon-settings-explanation');
        const tooltip = page.locator('#accessible-example').getByRole('tooltip');
        await expect(explanation).toBeHidden();
        await action.hover();
        await expect(tooltip).toHaveText('Показать пояснение настроек');
        await action.click();
        await expect(tooltip).toBeHidden();
        await expect(explanation).toBeVisible();
        await action.click();
        await expect(explanation).toBeHidden();
        await action.press('Shift+Tab');
        await action.focus();
        await expect(tooltip).toBeVisible();
        await action.press('Escape');
        await expect(tooltip).toBeHidden();
        await expect(action).toBeFocused();
        await expect(action).toHaveAttribute('aria-expanded', 'false');
        await page.keyboard.press('Enter');
        await expect(action).toHaveAttribute('aria-expanded', 'true');
        await expect(explanation).toBeVisible();
        await page.keyboard.press('Space');
        await expect(action).toHaveAttribute('aria-expanded', 'false');
        await expect(explanation).toBeHidden();
        const dictionary = page.locator('#icon-dictionary');
        const groupSource = original.match(/const groups=(\[[\s\S]*?\]);/)[1];
        const names = [...groupSource.matchAll(/'([a-z_ ]+)'/g)].flatMap((match) =>
          match[1].split(' '),
        );
        await expect(dictionary.locator('.glyph code')).toHaveText(names);
        await expect(dictionary.locator('.glyph ds-icon')).toHaveCount(names.length);
        const search = dictionary.getByRole('searchbox');
        await search.fill('delete');
        await expect(dictionary.locator('.glyph code')).toHaveText(['delete']);
        await search.fill('');
        await expect(page.locator('#size-example ds-icon')).toHaveCount(4);
        const sizes = await page
          .locator('#size-example ds-icon')
          .evaluateAll((icons) => icons.map((el) => parseFloat(getComputedStyle(el).width)));
        assert.ok(sizes.every((size, index) => size > 0 && (!index || size > sizes[index - 1])));
        await expect(
          page.getByRole('img', { name: 'Доступ ограничен', exact: true }),
        ).toBeVisible();
        await expect(page.locator('#accessible-example ds-icon').first()).toHaveAttribute(
          'aria-hidden',
          'true',
        );
        await page.locator('section[aria-labelledby="sizes"] > details > summary').focus();
        await page.keyboard.press('Enter');
        await expect(page.locator('section[aria-labelledby="sizes"] > details')).toHaveAttribute(
          'open',
        );
        await page.evaluate(() => document.fonts.ready);
        assert.ok(
          await page.evaluate(() => document.fonts.check('20px "Material Symbols Outlined"')),
        );
      }
      if (slug === 'status') {
        const surfaces = page.locator('#surface-demo');
        const choose = surfaces.getByRole('combobox', { name: 'Пример статуса' });
        const show = surfaces.getByRole('button', { name: 'Показать уведомление' });
        await expect(surfaces.locator('ds-badge')).toHaveText('Отчёт готов');
        await choose.click();
        await page.getByRole('option', { name: /Топливо заканчивается/ }).click();
        await expect(surfaces.locator('ds-badge')).toHaveText('Топливо заканчивается');
        await expect(surfaces.locator('ds-banner')).toContainText('Запланируйте заправку.');
        await show.press('Enter');
        const toast = page.locator('#site-toasts [data-ds-toast]');
        await expect(toast.locator('[data-ds-toast-body]')).toHaveText('Топливо заканчивается');
        await expect(toast.locator('[data-ds-toast-icon]')).toHaveText('warning');
        await expect(show).toBeFocused();
        await toast.getByRole('button', { name: 'Закрыть уведомление' }).press('Enter');
        await expect(show).toBeFocused();
        await choose.click();
        await page.getByRole('option', { name: /В очереди/ }).click();
        await expect(surfaces.locator('ds-badge')).toHaveText('В очереди');
        await expect(surfaces.locator('ds-banner')).toHaveCount(0);
        await expect(show).toHaveCount(0);
        const report = page.locator('#ready-interface');
        await expect(report.locator('ds-badge')).toHaveText('Готов');
        await expect(report.locator('ds-banner')).toContainText('Отчёт сформирован');
        await expect(
          page.locator('section[aria-labelledby="пример-кода"] code').last(),
        ).toContainText('<ds-banner tone="success"');
        for (const id of ['status-roles', 'status-palette', 'status-custom']) {
          await page.locator('#' + id + ' summary').focus();
          await page.keyboard.press('Enter');
          await expect(page.locator('#' + id)).toHaveAttribute('open');
        }
        await expect(page.locator('.palette-row')).toHaveCount(5);
        await expect(page.locator('.palette-row ds-badge')).toHaveText([
          'В очереди',
          'Маршрут обновлён',
          'Отчёт готов',
          'Топливо заканчивается',
          'Не удалось сохранить',
        ]);
        await expect(page.locator('.status-dot')).toHaveCount(2);
        await expect(page.locator('#status-custom aurora-code-block code')).toContainText(
          'color: var(--ds-success-fg)',
        );
      }
      if (slug === 'motion') {
        await expect(
          page.locator('article').getByRole('link', { name: 'Skeleton', exact: true }),
        ).toHaveAttribute('href', /\/components\/skeleton(?:\?|$)/);
        await page.locator('section[aria-labelledby="reduced"] summary').focus();
        await page.keyboard.press('Enter');
        const loadingDemo = page.locator('#loading-demo');
        await expect(loadingDemo).toBeVisible();
        await expect(loadingDemo).not.toHaveAttribute('data-migration-placeholder');
        const startLoading = loadingDemo.getByRole('button', { name: 'Проверить загрузку' });
        await expect(loadingDemo.getByRole('status')).toHaveText('Готово к проверке.');
        await startLoading.click();
        await expect(startLoading).toBeDisabled();
        await expect(loadingDemo.locator('ds-spinner')).toHaveAttribute('aria-hidden', 'true');
        await expect(loadingDemo.getByRole('status')).toHaveText('Загружаем объекты…');
        await expect(loadingDemo.getByRole('status')).toHaveText('Объекты загружены.');
        await expect(loadingDemo.locator('ds-spinner')).toHaveCount(0);
        await expect(startLoading).toBeEnabled();
        await expect(
          page.locator('section[aria-labelledby="дальше"] a[href*="/components/spinner"]'),
        ).toHaveText('Spinner');
        await page.locator('section[aria-labelledby="для-разработчика"] summary').focus();
        await page.keyboard.press('Enter');
        await expect(page.locator('.reference-table tbody tr')).toHaveCount(4);
        await expect(page.locator('aurora-code-block code')).toContainText(
          '@media (prefers-reduced-motion: reduce)',
        );
        assert.equal(
          await page
            .locator('[data-motion-reduced]')
            .evaluate((el) => getComputedStyle(el).getPropertyValue('--ds-dur-fast').trim()),
          '0ms',
        );
      }
      if (slug === 'content') {
        const example = page.getByRole('link', { name: 'Пустой результат поиска', exact: true });
        const target = new URL('foundations/layout' + new URL(page.url()).search + '#table', url);
        await expect(example).toHaveAttribute(
          'href',
          target.pathname + target.search + target.hash,
        );
        const bannerUrl = new URL(
          await page.getByRole('link', { name: 'Banner', exact: true }).getAttribute('href'),
          page.url(),
        );
        assert.ok(bannerUrl.pathname.endsWith('/components/banner'));
        assert.equal(bannerUrl.searchParams.get('theme'), theme);
      }
      if (slug === 'accessibility' || slug === 'content') {
        await expect(page.locator('#demo')).toHaveAttribute('data-ds-theme', theme);
        await expect(page.locator('#demo')).toHaveAttribute('data-ds-appearance', appearance);
        await expect(page.locator('#demo')).toHaveAttribute('data-ds-density', density);
        for (const details of await page.locator('article details').all()) {
          await expect(details).not.toHaveAttribute('open');
          await details.locator('summary').focus();
          await page.keyboard.press('Enter');
          await expect(details).toHaveAttribute('open');
        }
        if (slug === 'accessibility') {
          await expect(page.locator('article a[href^="https://www.w3.org/"]')).toHaveCount(3);
          await expect(
            page.locator('section[aria-labelledby="для-разработчика"] aurora-code-block'),
          ).toHaveCount(1);
          const form = page.locator('#demo form');
          await expect(form).toHaveCount(1);
          const input = form.getByRole('textbox', { name: 'Название объекта' });
          await input.fill('');
          await input.press('Tab');
          await expect(form.locator('[dsError]')).toHaveText('Обязательное поле.');
          await expect(input).toHaveAttribute('aria-invalid', 'true');
          await input.fill('Тестовый объект');
          await expect(form.locator('[dsError]')).toHaveCount(0);
          await form.getByRole('button', { name: 'Сохранить', exact: true }).click();
          await expect(form.getByRole('status')).toContainText('Тестовый объект');
        } else {
          const demo = page.locator('#demo');
          const panel = demo.getByRole('tabpanel');
          await expect(panel).toHaveAccessibleName('Ничего не найдено');
          await expect(panel.getByRole('heading')).toHaveText([
            'Слишком общее',
            'Понятно, что дальше',
          ]);
          await expect(panel.locator('p')).toHaveText([
            'Нет данных',
            'Объекты не найдены',
            'Измените запрос или сбросьте фильтры.',
          ]);
          const error = demo.getByRole('tab', { name: 'Ошибка', exact: true });
          await error.click();
          await expect(panel).toContainText('Не удалось загрузить объекты');
          await error.press('Home');
          await expect(
            demo.getByRole('tab', { name: 'Нет объектов', selected: true }),
          ).toBeFocused();
          await expect(panel).toContainText('Добавьте первый объект');
          await page.keyboard.press('ArrowRight');
          await expect(panel).toHaveAccessibleName('Ничего не найдено');
          await expect(page.locator('section[aria-labelledby="data"] li')).toHaveCount(4);
        }
      }
      if (slug === 'layout' || slug === 'sorting') {
        for (const details of await page.locator('article details').all()) {
          await expect(details).not.toHaveAttribute('open');
          await details.locator('summary').focus();
          await page.keyboard.press('Enter');
          await expect(details).toHaveAttribute('open');
        }
        if (slug === 'layout') {
          const filters = page.locator('#table-example');
          const search = filters.getByRole('searchbox', { name: 'Название объекта' });
          const online = filters.getByRole('switch', { name: 'Только на связи' });
          const table = filters.getByRole('table', { name: 'Объекты и водители' });
          await expect(table.getByRole('rowheader')).toHaveCount(3);
          await search.fill(' vOlVo ');
          await expect(table.getByRole('rowheader')).toHaveText(['Volvo FH16']);
          await online.press('Space');
          await expect(filters.getByRole('status')).toHaveText('Найдено объектов: 0');
          await expect(filters.getByText('Объекты не найдены', { exact: true })).toBeVisible();
          await filters.getByRole('button', { name: 'Сбросить фильтры' }).press('Enter');
          await expect(
            filters.getByRole('region', { name: 'Результаты фильтрации' }),
          ).toBeFocused();
          await expect(search).toHaveValue('');
          await expect(online).not.toBeChecked();
          await expect(table.getByRole('rowheader')).toHaveCount(3);
          await online.press('Space');
          await expect(table.getByRole('rowheader')).toHaveText(['МАЗ 5440', 'Scania R450']);
          const workspace = page.locator('#map-example');
          const objects = workspace.locator('ds-card');
          await workspace.getByRole('button', { name: 'Выбрать Volvo FH16 на карте' }).click();
          await expect(
            objects.getByRole('button', { name: 'Volvo FH16', exact: true }),
          ).toHaveAttribute('aria-pressed', 'true');
          await expect(workspace.getByRole('status')).toContainText('Мария Петрова');
          await objects.getByRole('button', { name: 'Scania R450', exact: true }).press('Enter');
          await expect(
            workspace.getByRole('button', { name: 'Выбрать Scania R450 на карте' }),
          ).toHaveAttribute('aria-pressed', 'true');
          const width = page.locator('#width-example');
          await width.getByRole('textbox').fill('Новый парк');
          await width.getByRole('tab', { name: 'Карта' }).click();
          await width.getByRole('button', { name: 'На всю ширину' }).click();
          await expect(width.getByRole('tabpanel').getByRole('status')).toHaveText(
            'Карта использует всё доступное место.',
          );
          await width.getByRole('tab', { name: 'Форма' }).click();
          await expect(width.getByRole('textbox')).toHaveValue('Новый парк');
          await expect(page.locator('aurora-code-block .language')).toHaveText([
            'workspace.css',
            'product-grid.css',
          ]);
          await expect(page.locator('#anatomy-example .column-sheet span')).toHaveCount(12);
          await expect(page.locator('#spans-example .span-row')).toHaveCount(4);
          await expect(page.locator('#spans-example .span-block')).toHaveText([
            '12',
            '6',
            '6',
            '4',
            '4',
            '4',
            '8',
            '4',
          ]);
          await expect(page.locator('#centering-example .span-block')).toHaveText([
            '8 колонок',
            '10 колонок',
            '12 колонок',
          ]);
          const centered = await page
            .locator('#centering-example .span-block')
            .evaluateAll((blocks) =>
              blocks.map((el) => {
                const r = el.getBoundingClientRect();
                return r.left + r.width / 2;
              }),
            );
          assert.ok(centered.every((center) => Math.abs(center - centered[0]) < 1));
          await expect(page.locator('.grid-standard tbody tr')).toHaveCount(4);
          await expect(page.locator('aurora-code-block code').first()).toContainText(
            '@container (max-width: 600px)',
          );
          await expect(page.locator('aurora-code-block code').nth(1)).toContainText(
            'column-gap: var(--ds-gap-sm)',
          );
          assert.equal(
            await page
              .locator('#spans-example .span-row')
              .first()
              .evaluate((el) => getComputedStyle(el).columnGap),
            density === 'cozy' ? '16px' : '12px',
          );
        } else {
          await expect(page.locator('#sorting-reference')).toHaveAttribute('open');
          await expect(page.locator('#sorting-reference h3')).toHaveText([
            'Поле и направление',
            'Порядок всего набора',
            'Клавиатура и собственная кнопка',
          ]);
          await expect(page.locator('#sorting-reference')).toContainText(
            'При постраничной загрузке передавайте выбор серверу',
          );
          // The scene: menu options combine field and direction; the trigger shows the order.
          const scene = page.locator('#ready-interface');
          const trigger = scene.getByRole('button', { name: /^Сортировка:/ });
          await expect(trigger).toBeVisible();
          await expect(scene.getByRole('status')).toContainText('Дата · Сначала новые');
          await expect(scene.getByRole('button', { name: 'Сбросить' })).toBeDisabled();
          await trigger.click();
          const menu = page.getByRole('menu');
          const options = menu.getByRole('menuitemradio');
          await expect(options).toHaveCount(6);
          await options.filter({ hasText: 'Скорость · Сначала больше' }).click();
          await expect(menu).toHaveCount(0);
          await expect(scene.getByRole('status')).toContainText('Скорость · Сначала больше');
          await expect(scene.locator('.objects li').first()).toContainText('Бензовоз-2');
          // Keyboard: ArrowDown opens on the first option; Escape returns focus without changes.
          await trigger.focus();
          await trigger.press('ArrowDown');
          await expect(
            menu.getByRole('menuitemradio', { name: 'Дата · Сначала новые' }),
          ).toBeFocused();
          await page.keyboard.press('Escape');
          await expect(menu).toHaveCount(0);
          await expect(trigger).toBeFocused();
          // Reset returns the initial order and is disabled while it is active.
          await scene.getByRole('button', { name: 'Сбросить' }).click();
          await expect(scene.getByRole('status')).toContainText('Дата · Сначала новые');
          await expect(scene.locator('.objects li').first()).toContainText('Самосвал-3');
          await expect(scene.getByRole('button', { name: 'Сбросить' })).toBeDisabled();
        }
      }
      if (slug === 'themes' || slug === 'theme-colors') {
        for (const details of await page.locator('article details').all()) {
          await details.locator('summary').focus();
          await page.keyboard.press('Enter');
          await expect(details).toHaveAttribute('open');
        }
        if (slug === 'themes') {
          const brands = page.locator('#brand-comparison > *');
          await brands.first().getByRole('button', { name: 'Сохранить изменения' }).click();
          await expect(brands.first().getByRole('status')).toHaveText('Изменения сохранены.');
          await expect(brands.last().getByRole('status')).toHaveText(
            'Главное действие, акцент и статус',
          );
          await expect(page.locator('.token-row')).toHaveCount(10);
          for (const value of await page.locator('.token-row .value').all()) {
            await expect(value).not.toBeEmpty();
          }
          await expect(page.locator('#brand-comparison > *').first()).toHaveAttribute(
            'data-ds-theme',
            'DEFAULT',
          );
          await expect(page.locator('#brand-comparison > *').last()).toHaveAttribute(
            'data-ds-theme',
            'RED2',
          );
          for (const sample of await page.locator('#brand-comparison > *').all()) {
            await expect(sample).toHaveAttribute('data-ds-appearance', appearance);
            await expect(sample).toHaveAttribute('data-ds-density', density);
          }
          await expect(page.locator('#ready-interface')).toHaveAttribute('data-ds-theme', theme);
          await expect(page.locator('#token-values .token-row').first()).toHaveAttribute(
            'data-ds-theme',
            theme,
          );
        } else {
          for (const prefix of ['p', 'd']) {
            const button = page.locator('#' + prefix + '-btn');
            await button.click();
            await expect(page.locator('#' + prefix + '-result')).toHaveText(
              'Отчёт построен. Объектов: 4. Запуск: 1.',
            );
          }
          await expect(page.locator('.contrast-pair')).toHaveCount(6);
          await expect(page.locator('#out .language')).toHaveText('CSS');
          await expect(page.locator('#palette-reference .tok')).toHaveCount(15);
          await expect(page.locator('ds-card#pl')).toHaveAttribute('data-ds-appearance', 'light');
          await expect(page.locator('ds-card#pd')).toHaveAttribute('data-ds-appearance', 'dark');
          for (const preview of await page.locator('.proof > ds-card').all()) {
            await expect(preview).toHaveAttribute('data-ds-density', density);
            await expect(preview).toHaveCSS('padding', density === 'compact' ? '12px' : '16px');
          }
          await expect(page.locator('#r-brand .hex')).toHaveText('#2b5f9e');
          await page.locator('#bt').focus();
          await expect(page.locator('#bt')).toHaveCSS('outline-style', 'none');
          await expect(page.locator('#bt')).toHaveCSS('border-top-width', '0px');
          await expect(page.locator('#bs')).toHaveCSS('border-top-width', '0px');
          await expect(page.locator('.bar').first()).toHaveCSS('border-top-width', '0px');
          await page.locator('#bt').fill('#ffffff');
          await expect(page.locator('#r-brand .hex')).not.toHaveText('#ffffff');
          await expect(page.locator('#bs')).toHaveValue('#ffffff');
          const validCode = await page.locator('aurora-code-block code').textContent();
          await page.locator('#bt').fill('invalid');
          await expect(page.locator('#bt')).toHaveAttribute('aria-invalid', 'true');
          await expect(page.locator('#input-error')).toContainText('Введите цвет');
          assert.equal(await page.locator('aurora-code-block code').textContent(), validCode);
          await expect(page.locator('#bs')).toHaveValue('#ffffff');
          await page.locator('#bs').fill('#2b5f9e');
          await expect(page.locator('#bt')).toHaveValue('#2b5f9e');
          await expect(page.locator('#input-error')).toBeEmpty();
          await page.locator('#at').fill('#c1291f');
          await expect(page.locator('#warns')).toContainText('danger');
          await page.locator('#nm').fill('a b:1');
          await expect(page.locator('aurora-code-block code')).toContainText(
            '[data-ds-theme="AB1"]',
          );
          await page.locator('#at').fill('#efd63c');
        }
      }
      if (slug === 'charts' || slug === 'logo') {
        for (const details of await page.locator('article details').all()) {
          await expect(details).not.toHaveAttribute('open');
          await details.locator('summary').focus();
          await page.keyboard.press('Enter');
          await expect(details).toHaveAttribute('open');
        }
        await expect(page.locator('#ready-interface')).toHaveAttribute('data-ds-theme', theme);
        await expect(page.locator('#ready-interface')).toHaveAttribute(
          'data-ds-appearance',
          appearance,
        );
        await expect(page.locator('#ready-interface')).toHaveAttribute('data-ds-density', density);
        if (slug === 'charts') {
          const plot = page.locator('.speed-plot');
          const maz = page.getByRole('button', { name: 'МАЗ 5440', exact: true });
          const volvo = page.getByRole('button', { name: 'Volvo FH16', exact: true });
          const colors = await plot.evaluate((el) =>
            [1, 2].map((n) =>
              getComputedStyle(el)
                .getPropertyValue('--ds-series-' + n)
                .trim(),
            ),
          );
          const line = (color) => plot.locator('path[stroke="' + color + '"]');
          const fuel = page.getByRole('table', { name: 'Уровень топлива' });
          await expect(fuel.getByRole('rowheader')).toHaveText('МАЗ 5440');
          await expect(fuel.getByRole('cell')).toHaveText('24 %');
          const sparkline = fuel.getByRole('img', { name: /с 40 до 24 %/ });
          const fuelLine = (color) => sparkline.locator('path[stroke="' + color + '"]');
          await expect(fuelLine(colors[0])).toHaveAttribute('d', /^M[^M]+M[^M]+$/);
          await expect(sparkline.locator('svg text')).toHaveCount(0);
          // SVG starts a new subpath after the gap at 11:00.
          await expect(line(colors[0])).toHaveAttribute('d', /^M[^M]+M[^M]+$/);
          await expect(line(colors[1])).toHaveAttribute('stroke-dasharray', /\d/);
          await maz.press('Space');
          await expect(maz).toHaveAttribute('aria-pressed', 'false');
          await expect(line(colors[0])).toHaveCount(0);
          await volvo.click();
          await expect(line(colors[1])).toHaveCount(0);
          await volvo.click();
          if (appearance === 'light' && theme === 'DEFAULT') {
            const setting = page.getByRole('combobox', { name: 'Оформление демонстраций' });
            await setting.selectOption('dark');
            await expect(page.locator('#ready-interface')).toHaveAttribute(
              'data-ds-appearance',
              'dark',
            );
            await expect(maz).toHaveAttribute('aria-pressed', 'false');
            const darkColors = await plot.evaluate((el) =>
              [1, 2].map((n) =>
                getComputedStyle(el)
                  .getPropertyValue('--ds-series-' + n)
                  .trim(),
              ),
            );
            await expect(line(darkColors[1])).toBeAttached();
            await expect(fuelLine(darkColors[0])).toBeAttached();
            await expect(line(darkColors[0])).toHaveCount(0);
            await setting.selectOption(appearance);
          }
          await maz.press('Enter');
          await expect(line(colors[0])).toBeAttached();
          await expect(page.locator('#data-rows tr')).toHaveCount(7);
          await expect(page.locator('#data-rows tr').nth(3).locator('th,td')).toHaveText([
            '11:00',
            'Нет данных',
            '64',
          ]);
          await expect(page.locator('#series-palette code')).toHaveText(
            Array.from({ length: 8 }, (_, i) => 'series-' + (i + 1)),
          );
          await expect(page.locator('#series-palette')).toHaveAttribute(
            'data-ds-appearance',
            appearance,
          );
          const swatches = await page
            .locator('#series-palette .swatch')
            .evaluateAll((items) => items.map((el) => getComputedStyle(el).backgroundColor));
          assert.equal(new Set(swatches).size, 8);
          assert.ok(swatches.every((color) => color !== 'rgba(0, 0, 0, 0)'));
        } else {
          const full = page.locator('#ready-interface');
          const compact = page.locator('#compact-interface');
          await expect(full).toHaveCSS('padding', '0px');
          await expect(compact).toHaveCSS('padding', '0px');
          await expect(full.getByText('Aurora', { exact: true })).toBeVisible();
          await expect(full.locator('ds-badge')).toHaveText('DEV');
          await expect(full.locator('img')).toHaveAttribute('alt', '');
          await expect(compact.getByRole('img', { name: 'Aurora' })).toBeVisible();
          await expect(compact.locator('ds-badge')).toHaveCount(0);
          await expect(page.locator('article img')).toHaveCount(7);
          for (const image of await page.locator('article img').all()) {
            assert.ok(await image.evaluate((el) => el.complete && el.naturalWidth > 0));
          }
          for (const image of await page.locator('article img:not(#ready-interface img)').all()) {
            await expect(image).toHaveAttribute('alt', /.+/);
          }
          await expect(page.locator('.sample')).toHaveCount(2);
          for (const sample of await page.locator('.sample').all()) {
            await expect(sample).toHaveAttribute('data-ds-appearance', 'light');
            await expect(sample).toHaveAttribute('data-ds-theme', theme);
          }
          await expect(page.locator('#background-scene')).toHaveAttribute(
            'data-ds-appearance',
            appearance,
          );
          for (const plate of await page.locator('.plate').all()) {
            await expect(plate).toHaveCSS('width', '34px');
            await expect(plate.locator('img')).toHaveCSS('width', '26px');
          }
        }
      }
      if (slug === 'themes' || slug === 'appearance') {
        const settings = page.locator('#ready-interface ds-card');
        await expect(codeSection.locator('details aurora-code-block code')).toContainText(
          '<ds-card',
        );
        await expect(settings.locator('ds-badge')).toHaveText('На связи');
        await settings.getByRole('button', { name: 'Сохранить изменения' }).click();
        await expect(settings.getByRole('status')).toHaveText('Изменения сохранены.');
        await settings.getByRole('checkbox', { name: 'Показывать трек' }).uncheck();
        await expect(settings.getByRole('status')).toHaveText('Измените настройку и сохраните.');
      }
      assert.deepEqual(
        await pageViolations(page),
        [],
        `${slug}/${theme}/${appearance}/${density}: accessibility`,
      );
      await page.locator('.page-contents a').last().click();
      await expect(
        page.locator(
          'h2[id="' + supplementalHeadings.at(-1).toLowerCase().replaceAll(' ', '-') + '"]',
        ),
      ).toBeFocused();
      await page.reload();
      await expect(
        page.locator(
          'h2[id="' + supplementalHeadings.at(-1).toLowerCase().replaceAll(' ', '-') + '"]',
        ),
      ).toBeFocused();
      if (theme === 'DEFAULT' && appearance === 'light') {
        await page.locator('#catalog-main').evaluate((el) => el.scrollTo(0, 0));
        await expect(page.locator('.page-contents a[aria-current="location"]')).toHaveText(
          headings[0],
        );
        await page.screenshot({ path: join(root, `.tmp/${slug}-wide.png`) });
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url + `foundations/${slug}?theme=RED2&appearance=dark&density=compact`);
    await expect(page.locator('h1')).toHaveText(title);
    if (slug === 'layout') {
      const filters = page.locator('#table-example');
      const scroller = filters.getByRole('region', { name: 'Результаты фильтрации' });
      assert.ok(await scroller.evaluate((el) => el.scrollWidth > el.clientWidth));
      const search = filters.getByRole('searchbox');
      const before = await search.boundingBox();
      await scroller.evaluate((el) => {
        el.scrollLeft = el.scrollWidth;
      });
      assert.ok(await scroller.evaluate((el) => el.scrollLeft > 0));
      assert.equal((await search.boundingBox()).x, before.x);
    }
    for (const summary of await page.locator('article summary').all()) await summary.click();
    assert.deepEqual(await pageViolations(page), [], `${slug}: mobile accessibility`);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    );
    await page.locator('#catalog-main').evaluate((el) => el.scrollTo(0, 0));
    await page.screenshot({ path: join(root, `.tmp/${slug}-mobile.png`) });
    await page.setViewportSize({ width: 1472, height: 1000 });
  }
}
