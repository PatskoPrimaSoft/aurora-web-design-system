import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DsAccordionComponent } from './accordion.component';
import { DsExpansionContentDirective } from './expansion-content.directive';
import { DsExpansionPanelComponent } from './expansion-panel.component';

@Component({
  imports: [DsAccordionComponent, DsExpansionPanelComponent, DsExpansionContentDirective],
  template: `
    <ds-expansion-panel label="Заметка" [(expanded)]="note" (expandedChange)="events.push($event)">
      <input aria-label="Заметка" />
    </ds-expansion-panel>
    <ds-accordion [multiple]="multiple()">
      <ds-expansion-panel label="Автомобили" [(expanded)]="first">
        <ds-expansion-panel label="Вложенная" expanded>Список</ds-expansion-panel>
      </ds-expansion-panel>
      <ds-expansion-panel [(expanded)]="second">
        <span dsExpansionHeader>Рейсы <strong>12</strong></span>
        <ng-template dsExpansionContent><input aria-label="Фильтр" /></ng-template>
      </ds-expansion-panel>
      <ds-expansion-panel label="Архив" disabled>Нет доступа</ds-expansion-panel>
      @if (extra()) {
        <ds-expansion-panel label="Дополнительно" expanded>Подробности</ds-expansion-panel>
      }
    </ds-accordion>
  `,
})
class Host {
  readonly group = viewChild.required(DsAccordionComponent);
  readonly multiple = signal(false);
  readonly first = signal(true);
  readonly second = signal(false);
  readonly extra = signal(false);
  readonly note = signal(false);
  readonly events: boolean[] = [];
}

describe('Expansion panel и Accordion', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let element: HTMLElement;
  let note: HTMLButtonElement;
  let first: HTMLButtonElement;
  let nested: HTMLButtonElement;
  let second: HTMLButtonElement;
  let disabled: HTMLButtonElement;

  const open = (button: HTMLButtonElement) => button.getAttribute('aria-expanded') === 'true';
  const body = (button: HTMLButtonElement) =>
    element.querySelector<HTMLElement>('#' + button.getAttribute('aria-controls'))!;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    host = fixture.componentInstance;
    element = fixture.nativeElement;
    [note, first, nested, second, disabled] = Array.from(element.querySelectorAll('button'));
  });

  it('связывает заголовки с уникальными областями и принимает свою подпись', () => {
    const buttons = [note, first, nested, second, disabled];
    expect(new Set(buttons.map(body)).size).toBe(buttons.length);
    for (const button of buttons) {
      expect(button.type).toBe('button');
      expect(body(button).inert).toBe(!open(button));
    }
    expect(note.textContent).toContain('Заметка');
    expect(second.querySelector('strong')?.textContent).toBe('12');
    expect(disabled.disabled).toBeTrue();
  });

  it('переключает одиночную панель и сохраняет поле, созданное до открытия', async () => {
    const input = body(note).querySelector('input')!;
    note.click();
    await fixture.whenStable();
    expect(host.note()).toBeTrue();
    expect(body(note).inert).toBeFalse();
    input.value = 'Черновик';
    note.click();
    await fixture.whenStable();
    expect(body(note).inert).toBeTrue();
    expect(body(note).querySelector('input')).toBe(input);
    expect(input.value).toBe('Черновик');
    expect(host.events).toEqual([true, false]);
    expect(open(first)).toBeTrue();
  });

  it('возвращает фокус при закрытии извне и не дублирует входные изменения', async () => {
    host.note.set(true);
    await fixture.whenStable();
    const input = body(note).querySelector('input')!;
    input.focus();
    expect(document.activeElement).toBe(input);
    host.note.set(false);
    await fixture.whenStable();
    expect(document.activeElement).toBe(note);
    expect(host.events).toEqual([]);
  });

  it('при выборе закрывает соседа, уведомляет родителя и допускает пустую группу', async () => {
    second.click();
    await fixture.whenStable();
    expect(host.first()).toBeFalse();
    expect(host.second()).toBeTrue();
    expect(open(first)).toBeFalse();
    expect(open(nested)).toBeTrue();
    second.click();
    await fixture.whenStable();
    expect(host.second()).toBeFalse();
    expect(open(first)).toBeFalse();
  });

  it('учитывает программное раскрытие в обе стороны', async () => {
    host.second.set(true);
    await fixture.whenStable();
    expect(host.first()).toBeFalse();
    expect(open(second)).toBeTrue();
    host.first.set(true);
    await fixture.whenStable();
    expect(host.second()).toBeFalse();
    expect(open(first)).toBeTrue();
  });

  it('создаёт шаблон один раз по первому запросу и сохраняет его после сворачивания', async () => {
    expect(body(second).querySelector('input')).toBeNull();
    second.click();
    await fixture.whenStable();
    const filter = body(second).querySelector('input')!;
    filter.value = 'Минск';
    first.click();
    await fixture.whenStable();
    expect(body(second).inert).toBeTrue();
    second.click();
    await fixture.whenStable();
    expect(body(second).querySelector('input')).toBe(filter);
    expect(filter.value).toBe('Минск');
  });

  it('применяет массовые действия только к доступным панелям своей группы', async () => {
    host.group().closeAll();
    host.group().openAll();
    await fixture.whenStable();
    expect(open(first)).toBeFalse();
    expect(open(second)).toBeFalse();
    host.multiple.set(true);
    await fixture.whenStable();
    host.group().openAll();
    await fixture.whenStable();
    expect(open(first)).toBeTrue();
    expect(open(second)).toBeTrue();
    expect(open(disabled)).toBeFalse();
    host.group().closeAll();
    await fixture.whenStable();
    expect(open(first)).toBeFalse();
    expect(open(second)).toBeFalse();
    expect(open(nested)).toBeTrue();
  });

  it('при выключении multiple сохраняет первую открытую панель', async () => {
    host.multiple.set(true);
    await fixture.whenStable();
    second.click();
    await fixture.whenStable();
    expect(open(first) && open(second)).toBeTrue();
    host.multiple.set(false);
    await fixture.whenStable();
    expect(open(first)).toBeTrue();
    expect(open(second)).toBeFalse();
    expect(host.second()).toBeFalse();
  });

  it('обновляет группу при добавлении и удалении раскрытой панели', async () => {
    host.extra.set(true);
    await fixture.whenStable();
    expect(host.first()).toBeFalse();
    expect(open(element.querySelectorAll('button')[5])).toBeTrue();
    host.extra.set(false);
    await fixture.whenStable();
    first.click();
    await fixture.whenStable();
    expect(host.first()).toBeTrue();
  });
});
