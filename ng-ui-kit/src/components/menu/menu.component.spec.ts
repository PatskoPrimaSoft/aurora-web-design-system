import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DsMenuDividerDirective } from './menu-divider.directive';
import { DsMenuItemDirective } from './menu-item.directive';
import { DsMenuComponent } from './menu.component';
import { DsMenuTriggerDirective } from './menu-trigger.directive';
import {
  computeMenuPlacement,
  DS_MENU_GAP_PX,
  DS_MENU_MAX_HEIGHT_PX,
  DS_MENU_VIEWPORT_MARGIN_PX,
} from './menu-placement';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsMenuComponent, DsMenuItemDirective, DsMenuDividerDirective, DsMenuTriggerDirective],
  template: `
    <button #trigger type="button" data-testid="trigger" [dsMenuTrigger]="menu">Период</button>
    <ds-menu #menu>
      <button dsMenuItem type="button" [checked]="period() === 'day'" (click)="period.set('day')">Сегодня</button>
      <button dsMenuItem type="button" [checked]="period() === 'week'" (click)="period.set('week')">За неделю</button>
      <button dsMenuItem type="button" [checked]="period() === 'month'" (click)="period.set('month')">За месяц</button>
      <div dsMenuDivider></div>
      <button dsMenuItem type="button" [checked]="period() === 'custom'" disabled>Произвольный</button>
      <button dsMenuItem type="button" (click)="period.set('settings')">Настроить…</button>
    </ds-menu>
    <output data-testid="period">{{ period() }}</output>
  `,
})
class MenuHost {
  readonly period = signal('week');
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsMenuComponent, DsMenuItemDirective],
  template: `<ds-menu><button dsMenuItem type="button">Пункт</button></ds-menu>`,
})
class NoTriggerHost {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsMenuComponent, DsMenuItemDirective, DsMenuTriggerDirective],
  template: `
    <button type="button" [dsMenuTrigger]="menu">Фильтр</button>
    <ds-menu #menu menuLabel="Фильтры отчёта">
      <button dsMenuItem type="button">Применить</button>
    </ds-menu>
  `,
})
class MenuLabelHost {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsMenuComponent, DsMenuItemDirective, DsMenuTriggerDirective],
  template: `
    <button type="button" data-testid="trigger" [dsMenuTrigger]="menu">Действия</button>
    <ds-menu #menu>
      <button dsMenuItem type="button" aria-disabled="true" (click)="done.set(true)">
        Архивировать
      </button>
    </ds-menu>
    <output data-testid="done">{{ done() }}</output>
  `,
})
class AriaDisabledHost {
  readonly done = signal(false);
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsMenuComponent, DsMenuItemDirective, DsMenuTriggerDirective],
  template: `
    <button
      type="button"
      data-testid="trigger"
      [dsMenuTrigger]="current() === 'first' ? firstMenu : secondMenu"
    >
      Триггер
    </button>
    <ds-menu #firstMenu>
      <button dsMenuItem type="button">Первый пункт</button>
    </ds-menu>
    <ds-menu #secondMenu menuLabel="Второе меню">
      <button dsMenuItem type="button">Второй пункт</button>
    </ds-menu>
    <button type="button" data-testid="switch" (click)="current.set('second')">
      На второе меню
    </button>
  `,
})
class SwitchTriggerHost {
  readonly current = signal<'first' | 'second'>('first');
}

function key(element: Element, keyName: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key: keyName, bubbles: true, cancelable: true });
  element.dispatchEvent(event);
  return event;
}

describe('computeMenuPlacement', () => {
  const anchor = new DOMRect(100, 300, 120, 40);
  const viewport = { width: 1024, height: 768 };

  it('открывается под триггером, пока снизу хватает места', () => {
    const placement = computeMenuPlacement({
      anchor, viewport, align: 'start', gapPx: DS_MENU_GAP_PX, marginPx: DS_MENU_VIEWPORT_MARGIN_PX,
      panel: { width: 200, height: 100 },
    });
    expect(placement.expandedUp).toBe(false);
    expect(placement.top).toBe(anchor.bottom + DS_MENU_GAP_PX);
    expect(placement.left).toBe(anchor.left);
    expect(placement.maxHeight).toBe(DS_MENU_MAX_HEIGHT_PX);
  });

  it('раскрывается вверх, когда снизу не хватает, а сверху места больше', () => {
    const lowAnchor = new DOMRect(100, 700, 120, 40);
    const placement = computeMenuPlacement({
      anchor: lowAnchor, viewport, align: 'start', gapPx: DS_MENU_GAP_PX, marginPx: DS_MENU_VIEWPORT_MARGIN_PX,
      panel: { width: 200, height: 100 },
    });
    expect(placement.expandedUp).toBe(true);
    expect(placement.maxHeight).toBe(DS_MENU_MAX_HEIGHT_PX);
  });

  it('не раскрывается вверх, если сверху места меньше', () => {
    const tightAnchor = new DOMRect(100, 120, 120, 40);
    const placement = computeMenuPlacement({
      anchor: tightAnchor, viewport, align: 'start', gapPx: DS_MENU_GAP_PX, marginPx: DS_MENU_VIEWPORT_MARGIN_PX,
      panel: { width: 200, height: 400 },
    });
    expect(placement.expandedUp).toBe(false);
    expect(placement.top).toBe(tightAnchor.bottom + DS_MENU_GAP_PX);
  });

  it('выравнивание по концу привязывает панель правым краем и не выходит за экран', () => {
    const rightAnchor = new DOMRect(880, 300, 120, 40);
    const placement = computeMenuPlacement({
      anchor: rightAnchor, viewport, align: 'end', gapPx: DS_MENU_GAP_PX, marginPx: DS_MENU_VIEWPORT_MARGIN_PX,
      panel: { width: 300, height: 100 },
    });
    expect(placement.left).toBe(rightAnchor.right - 300);
  });

  it('сдвигает панель в пределы окна при нехватке места по горизонтали', () => {
    const rightAnchor = new DOMRect(980, 300, 40, 40);
    const placement = computeMenuPlacement({
      anchor: rightAnchor, viewport, align: 'start', gapPx: DS_MENU_GAP_PX, marginPx: DS_MENU_VIEWPORT_MARGIN_PX,
      panel: { width: 200, height: 100 },
    });
    expect(placement.left).toBe(viewport.width - DS_MENU_VIEWPORT_MARGIN_PX - 200);
  });

  it('ограничивает высоту лимитом приложения и доступным местом', () => {
    const placement = computeMenuPlacement({
      anchor, viewport, align: 'start', gapPx: DS_MENU_GAP_PX, marginPx: DS_MENU_VIEWPORT_MARGIN_PX,
      panel: { width: 200, height: 100 }, maxHeightPx: 100,
    });
    expect(placement.maxHeight).toBe(100);
    const cramped = new DOMRect(100, 700, 120, 40);
    const tight = computeMenuPlacement({
      anchor: cramped, viewport, align: 'start', gapPx: DS_MENU_GAP_PX, marginPx: DS_MENU_VIEWPORT_MARGIN_PX,
      panel: { width: 200, height: 100 }, maxHeightPx: 4000,
    });
    expect(tight.maxHeight).toBe(cramped.top - DS_MENU_GAP_PX - DS_MENU_VIEWPORT_MARGIN_PX);
  });
});

describe('DsMenuComponent', () => {
  // Каждый тест создаёт свой хост: TestBed сбрасывает модуль только перед тестом,
  // переопределения после создания первого fixture невозможны.
  let fixture: ComponentFixture<unknown>;

  function bootHost(): void {
    fixture = TestBed.createComponent(MenuHost);
    fixture.detectChanges();
  }

  // Синтетические события не запускают действия браузера: нативную активацию
  // кнопки (Enter/Space -> click) имитирует явный click(), привязки — detectChanges.
  function refresh(): void {
    fixture.detectChanges();
  }

  // Пункты: 0 Сегодня, 1 За неделю, 2 За месяц, 3 Произвольный (disabled), 4 Настроить…
  const layer = (): HTMLElement =>
    fixture.nativeElement.querySelector('[data-ds-menu-layer]') as HTMLElement;
  const trigger = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('[data-testid="trigger"]') as HTMLButtonElement;
  const items = (): HTMLButtonElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('[data-ds-menu-item]')) as HTMLButtonElement[];
  const isOpen = (): boolean => layer().matches(':popover-open');
  const activeElement = (): Element | null => document.activeElement;

  it('панель скрыта, пока меню не открыто, и связана с триггером', () => {
    bootHost();
    expect(layer().getAttribute('popover')).toBe('auto');
    expect(layer().getAttribute('role')).toBe('menu');
    expect(isOpen()).toBe(false);
    expect(trigger().getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(trigger().getAttribute('aria-controls')).toBe(layer().id);
    expect(layer().getAttribute('aria-labelledby')).toBe(trigger().id);
    expect(layer().getAttribute('aria-label')).toBe(null);
  });

  it('ArrowDown открывает меню и ставит фокус на первый доступный пункт', () => {
    bootHost();
    key(trigger(), 'ArrowDown');
    refresh();
    expect(isOpen()).toBe(true);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(activeElement()).toBe(items()[0]);
    // Крайние пункты списка ведут на края, недоступный пропускается.
    key(items()[0], 'End');
    expect(activeElement()).toBe(items()[4]);
    key(items()[4], 'Home');
    expect(activeElement()).toBe(items()[0]);
  });

  it('стрелки перемещают фокус по кругу, пропуская недоступный пункт', () => {
    bootHost();
    key(trigger(), 'ArrowDown');
    const [today, week, month, custom, settings] = items();
    key(today, 'ArrowDown');
    expect(activeElement()).toBe(week);
    key(week, 'ArrowDown');
    expect(activeElement()).toBe(month);
    // Произвольный недоступен: дальше идёт последнее действие.
    key(month, 'ArrowDown');
    expect(activeElement()).toBe(settings);
    // С последнего пункта стрелка замыкает круг на первый.
    key(settings, 'ArrowDown');
    expect(activeElement()).toBe(today);
    // Обратная стрелка замыкает круг через недоступный пункт.
    key(today, 'ArrowUp');
    expect(activeElement()).toBe(settings);
    expect(custom?.hasAttribute('disabled')).toBe(true);
  });

  it('клик по пункту выбирает: приложение получает состояние, меню закрывается, фокус на триггере', () => {
    bootHost();
    key(trigger(), 'ArrowDown');
    refresh();
    items()[0].click();
    refresh();
    expect(fixture.nativeElement.querySelector('[data-testid="period"]')?.textContent).toContain('day');
    expect(isOpen()).toBe(false);
    expect(activeElement()).toBe(trigger());
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
  });

  it('Space на пункте не отменяется: выбор выполняет нативный click с keyup', () => {
    bootHost();
    key(trigger(), 'ArrowDown');
    // preventDefault на keydown отменил бы нативную активацию кнопки на keyup.
    const event = key(items()[1], ' ');
    expect(event.defaultPrevented).toBe(false);
    // Синтетические события не запускают действия браузера: keyup имитирует click().
    items()[0].click();
    refresh();
    expect(fixture.nativeElement.querySelector('[data-testid="period"]')?.textContent).toContain('day');
    expect(isOpen()).toBe(false);
    expect(activeElement()).toBe(trigger());
  });

  it('Escape закрывает меню и возвращает фокус на триггер', () => {
    bootHost();
    key(trigger(), 'ArrowDown');
    key(items()[1], 'Escape');
    expect(isOpen()).toBe(false);
    expect(activeElement()).toBe(trigger());
    expect(fixture.nativeElement.querySelector('[data-testid="period"]')?.textContent).toContain('week');
  });

  it('Tab закрывает меню и возвращает фокус на триггер', () => {
    bootHost();
    key(trigger(), 'ArrowDown');
    key(items()[1], 'Tab');
    expect(isOpen()).toBe(false);
    expect(activeElement()).toBe(trigger());
  });

  it('ввод первых букв переводит фокус, повтор буквы перебирает совпадения', () => {
    bootHost();
    key(trigger(), 'ArrowDown');
    key(items()[0], 'з');
    expect(activeElement()).toBe(items()[1]);
    key(items()[1], 'з');
    expect(activeElement()).toBe(items()[2]);
  });

  it('стрелки отсчитывают шаг от реального фокуса, даже если его установили мимо меню', () => {
    bootHost();
    key(trigger(), 'ArrowDown');
    // Программная установка фокуса на пункт: позиция стрелок следует за ней.
    items()[1].focus();
    key(items()[1], 'ArrowDown');
    expect(activeElement()).toBe(items()[2]);
    key(items()[2], 'ArrowUp');
    expect(activeElement()).toBe(items()[1]);
  });

  it('новая буква после паузы начинает новый поиск', async () => {
    bootHost();
    key(trigger(), 'ArrowDown');
    key(items()[0], 'з');
    expect(activeElement()).toBe(items()[1]);
    await new Promise((resolve) => setTimeout(resolve, 520));
    key(items()[1], 'н');
    expect(activeElement()).toBe(items()[4]);
  });

  it('клик по пункту выбирает и закрывает, клик по разделителю оставляет меню открытым', () => {
    bootHost();
    key(trigger(), 'ArrowDown');
    items()[0].click();
    expect(isOpen()).toBe(false);
    expect(activeElement()).toBe(trigger());
    key(trigger(), 'ArrowDown');
    (fixture.nativeElement.querySelector('[data-ds-menu-divider]') as HTMLElement).click();
    expect(isOpen()).toBe(true);
  });

  it('обычное действие остаётся menuitem без aria-checked, выбор — menuitemradio', () => {
    bootHost();
    const [today, week, , custom, settings] = items();
    expect(today.getAttribute('role')).toBe('menuitemradio');
    expect(today.getAttribute('aria-checked')).toBe('false');
    expect(week.getAttribute('aria-checked')).toBe('true');
    expect(custom.getAttribute('aria-checked')).toBe('false');
    expect(settings.getAttribute('role')).toBe('menuitem');
    expect(settings.hasAttribute('aria-checked')).toBe(false);
  });

  it('панель позиционируется под триггером и уважает лимит высоты', () => {
    bootHost();
    key(trigger(), 'ArrowDown');
    const anchor = trigger().getBoundingClientRect();
    expect(Math.abs(parseFloat(layer().style.minWidth) - anchor.width)).toBeLessThan(0.5);
    expect(layer().style.maxHeight).toBe(DS_MENU_MAX_HEIGHT_PX + 'px');
    expect(parseFloat(layer().style.top)).toBeGreaterThan(anchor.bottom);
    key(trigger(), 'Escape');
  });

  it('внешний скролл пересчитывает позицию, скролл внутри панели — нет', () => {
    bootHost();
    key(trigger(), 'ArrowDown');
    // Триггер сместился, как при прокрутке страницы: скролл документа ведёт панель за триггером.
    trigger().style.marginTop = '200px';
    document.dispatchEvent(new Event('scroll'));
    const topAfterPageScroll = layer().style.top;
    expect(parseFloat(topAfterPageScroll)).toBeGreaterThan(trigger().getBoundingClientRect().top);
    // Событие скролла самой панели позицию не меняет: иначе прокрутка внутри дёргается.
    trigger().style.marginTop = '400px';
    layer().dispatchEvent(new Event('scroll', { bubbles: true }));
    expect(layer().style.top).toBe(topAfterPageScroll);
    key(trigger(), 'Escape');
  });

  it('меню без триггера не открывается', () => {
    fixture = TestBed.createComponent(NoTriggerHost);
    fixture.detectChanges();
    const panel = fixture.nativeElement.querySelector('[data-ds-menu-layer]') as HTMLElement;
    const component = fixture.debugElement.query((node) => node.name === 'ds-menu')!;
    (component.componentInstance as DsMenuComponent).openAt('first');
    expect(panel.matches(':popover-open')).toBe(false);
  });

  it('menuLabel задаёт доступное имя панели вместо имени триггера', () => {
    fixture = TestBed.createComponent(MenuLabelHost);
    fixture.detectChanges();
    const panel = fixture.nativeElement.querySelector('[data-ds-menu-layer]') as HTMLElement;
    expect(panel.getAttribute('aria-label')).toBe('Фильтры отчёта');
    expect(panel.getAttribute('aria-labelledby')).toBe(null);
  });

  it('aria-disabled пункт пропускается навигацией и игнорирует клик', () => {
    fixture = TestBed.createComponent(AriaDisabledHost);
    fixture.detectChanges();
    const triggerEl = fixture.nativeElement.querySelector('[data-testid="trigger"]') as HTMLButtonElement;
    const panel = fixture.nativeElement.querySelector('[data-ds-menu-layer]') as HTMLElement;
    const item = fixture.nativeElement.querySelector('[data-ds-menu-item]') as HTMLButtonElement;
    triggerEl.focus();
    key(triggerEl, 'ArrowDown');
    // Включённых пунктов нет: фокус остаётся на триггере, панель открыта.
    expect(panel.matches(':popover-open')).toBe(true);
    expect(document.activeElement).toBe(triggerEl);
    item.click();
    expect(panel.matches(':popover-open')).toBe(true);
    expect(fixture.nativeElement.querySelector('[data-testid="done"]')?.textContent).toContain('false');
  });

  it('смена [dsMenuTrigger] переносит точку привязки на новое меню', () => {
    fixture = TestBed.createComponent(SwitchTriggerHost);
    fixture.detectChanges();
    const triggerEl = fixture.nativeElement.querySelector('[data-testid="trigger"]') as HTMLButtonElement;
    const panels = fixture.nativeElement.querySelectorAll('[data-ds-menu-layer]');
    const first = panels[0] as HTMLElement;
    const second = panels[1] as HTMLElement;
    key(triggerEl, 'ArrowDown');
    expect(first.matches(':popover-open')).toBe(true);
    expect(second.matches(':popover-open')).toBe(false);
    expect(triggerEl.getAttribute('aria-controls')).toBe(first.id);
    key(triggerEl, 'Escape');
    (fixture.nativeElement.querySelector('[data-testid="switch"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(triggerEl.getAttribute('aria-controls')).toBe(second.id);
    key(triggerEl, 'ArrowDown');
    expect(second.matches(':popover-open')).toBe(true);
    expect(first.matches(':popover-open')).toBe(false);
    key(triggerEl, 'Escape');
  });
});
