import { Component, signal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DsFabComponent } from '../fab/fab.component';
import { DsMenuComponent } from '../menu/menu.component';
import { DsMenuItemDirective } from '../menu/menu-item.directive';
import { DsMenuTriggerDirective } from '../menu/menu-trigger.directive';
import { DsTooltipDirective, type DsTooltipPlacement } from './tooltip.directive';
import { placeTooltip } from './tooltip-placement';

@Component({
  imports: [
    DsTooltipDirective,
    DsMenuComponent,
    DsMenuItemDirective,
    DsMenuTriggerDirective,
    DsFabComponent,
  ],
  template: `
    <button
      id="action"
      [dsTooltip]="text()"
      [dsTooltipPlacement]="side()"
      [attr.aria-describedby]="description()"
      (click)="clicks = clicks + 1"
    >
      Сохранить
    </button>
    <input dsTooltip="Две буквы" aria-label="Код" />
    <button id="open-menu" [dsMenuTrigger]="menu">Меню</button>
    <ds-menu #menu
      ><button ds-menu-item id="export" dsTooltip="Выгрузить файл">Экспорт</button></ds-menu
    >
    <button dsFab label="Добавить объект" [extended]="extended()" [loading]="loading()"></button>
    <button
      id="custom-fab"
      dsFab
      label="Создать"
      [dsTooltip]="text()"
      dsTooltipPlacement="left"
    ></button>
  `,
})
class TooltipHost {
  readonly text = signal<string | null | undefined>('Сохранить колонки');
  readonly side = signal<DsTooltipPlacement>('bottom');
  readonly description = signal('hint');
  readonly extended = signal(false);
  readonly loading = signal(false);
  clicks = 0;
}

describe('DsTooltipDirective', () => {
  let fixture: ComponentFixture<TooltipHost>;
  let button: HTMLButtonElement;
  const tip = () =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('[role="tooltip"]');
  const pointer = (node: Element, type: string, pointerType = 'mouse') =>
    node.dispatchEvent(new PointerEvent(type, { pointerType }));
  // Дождаться доставки нативных MutationObserver после обновления атрибутов Angular.
  const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  const escape = () =>
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
  beforeEach(() => {
    fixture = TestBed.createComponent(TooltipHost);
    fixture.detectChanges();
    button = fixture.nativeElement.querySelector('#action');
  });

  it('associates the visible text with the focused control and preserves other descriptions', async () => {
    button.focus();
    expect(tip()!.matches(':popover-open')).toBeTrue();
    expect(tip()!.textContent).toBe('Сохранить колонки');
    const id = tip()!.id;
    expect(button.getAttribute('aria-describedby')).toBe('hint ' + id);
    fixture.componentInstance.description.set('updated another');
    fixture.detectChanges();
    await nextFrame();
    expect(button.getAttribute('aria-describedby')).toBe('updated another ' + id);
    escape();
    expect(document.activeElement).toBe(button);
    expect(tip()).toBeNull();
    expect(button.getAttribute('aria-describedby')).toBe('updated another');
  });

  it('updates plain text on a live binding and suppresses empty values', () => {
    button.focus();
    for (const value of ['   ', null, undefined]) {
      fixture.componentInstance.text.set(value);
      fixture.detectChanges();
      expect(tip()).toBeNull();
    }
    fixture.componentInstance.text.set('<b>Новый текст</b>');
    fixture.detectChanges();
    expect(tip()!.textContent).toBe('<b>Новый текст</b>');
    expect(tip()!.children.length).toBe(0);
    button.click();
    expect(fixture.componentInstance.clicks).toBe(1);
    expect(tip()).toBeNull();
  });

  it('keeps the tooltip open when crossing the gap or while the trigger has focus', fakeAsync(() => {
    pointer(button, 'pointerenter');
    pointer(button, 'pointerleave');
    pointer(tip()!, 'pointerenter');
    tick(200);
    expect(tip()).not.toBeNull();
    button.focus();
    pointer(tip()!, 'pointerleave');
    tick(200);
    expect(tip()).not.toBeNull();
    button.blur();
    expect(tip()).toBeNull();
  }));

  it('ignores touch hover, disabled and busy controls and removes the layer on destruction', async () => {
    pointer(button, 'pointerenter', 'touch');
    expect(tip()).toBeNull();
    button.disabled = true;
    pointer(button, 'pointerenter');
    expect(tip()).toBeNull();
    button.disabled = false;
    button.setAttribute('aria-busy', 'true');
    await nextFrame();
    expect(tip()).toBeNull();
    button.removeAttribute('aria-busy');
    button.focus();
    const layer = tip()!;
    expect(layer.isConnected).toBeTrue();
    fixture.destroy();
    expect(layer.isConnected).toBeFalse();
    expect(button.getAttribute('aria-describedby')).toBe('hint');
  });

  it('supports a native input, including a token scope on the input itself', () => {
    const input = fixture.nativeElement.querySelector('input');
    input.setAttribute('data-ds-appearance', 'dark');
    input.focus();
    expect(tip()!.getAttribute('data-ds-appearance')).toBe('dark');
    expect(input.children.length).toBe(0);
    expect(input.getAttribute('aria-describedby')).toBe(tip()!.id);
  });

  it('uses a single directive when the tooltip is explicitly bound on FAB', () => {
    const fab = fixture.nativeElement.querySelector('#custom-fab');
    fab.focus();
    expect(tip()!.textContent).toBe('Сохранить колонки');
    expect(fab.getAttribute('aria-label')).toBe('Создать');
    fixture.componentInstance.text.set(undefined);
    fixture.detectChanges();
    expect(tip()).toBeNull();
  });

  it('gives the first Escape to the tooltip and the second to its menu', () => {
    const panel: HTMLElement = fixture.nativeElement.querySelector('ds-panel');
    const opener = fixture.nativeElement.querySelector('#open-menu');
    opener.click();
    const action = panel.querySelector('button')!;
    expect(tip()!.textContent).toBe('Выгрузить файл');
    escape();
    expect(tip()).toBeNull();
    expect(panel.matches(':popover-open')).toBeTrue();
    expect(document.activeElement).toBe(action);
    escape();
    expect(panel.matches(':popover-open')).toBeFalse();
    expect(document.activeElement).toBe(opener);
  });

  it('shows the FAB label for a round or truncated button and hides it during loading', async () => {
    const fab: HTMLButtonElement = fixture.nativeElement.querySelector('[dsFab]');
    fab.focus();
    expect(tip()!.textContent).toBe('Добавить объект');
    fixture.componentInstance.extended.set(true);
    fixture.detectChanges();
    await nextFrame();
    expect(tip()).toBeNull();
    fab.style.width = '60px';
    window.dispatchEvent(new Event('resize'));
    expect(tip()!.textContent).toBe('Добавить объект');
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();
    await nextFrame();
    expect(tip()).toBeNull();
  });
});

describe('tooltip placement', () => {
  const viewport = { clientWidth: 400, clientHeight: 300 };
  const anchor = new DOMRect(175, 125, 50, 50);
  const layer = new DOMRect(0, 0, 80, 20);
  it('centres the layer on each requested side', () => {
    expect(placeTooltip(anchor, layer, viewport, 'top')).toEqual({ left: 160, top: 101 });
    expect(placeTooltip(anchor, layer, viewport, 'bottom')).toEqual({ left: 160, top: 179 });
    expect(placeTooltip(anchor, layer, viewport, 'left')).toEqual({ left: 91, top: 140 });
    expect(placeTooltip(anchor, layer, viewport, 'right')).toEqual({ left: 229, top: 140 });
  });
  it('flips at an edge, tries another axis and keeps the surface inside the viewport', () => {
    expect(placeTooltip(new DOMRect(0, 0, 40, 20), layer, viewport, 'top')).toEqual({
      left: 8,
      top: 24,
    });
    expect(placeTooltip(new DOMRect(160, 10, 40, 275), layer, viewport, 'bottom').left).toBe(204);
  });
});
