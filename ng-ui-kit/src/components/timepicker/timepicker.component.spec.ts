import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { provideDsLocale } from '../../locale/locale.service';
import { DsTimepickerComponent } from './timepicker.component';

@Component({
  imports: [DsTimepickerComponent, ReactiveFormsModule, FormsModule],
  template: `
    <ds-timepicker [(value)]="time" [showSeconds]="seconds" [disabled]="disabled"
      (focused)="focusCount = focusCount + 1" (blurred)="blurCount = blurCount + 1" />
    <ds-timepicker [formControl]="control" state="warning" (valueChange)="changes.push($event)" />
    <ds-timepicker [(ngModel)]="other" embedded />
    <button id="outside">Далее</button>
  `,
})
class Host {
  time: number | null = null;
  seconds = false;
  disabled = false;
  focusCount = 0;
  blurCount = 0;
  readonly control = new FormControl<number | null>(null, Validators.required);
  readonly changes: (number | null)[] = [];
  other = 3600;
}

function setup(index = 0) {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const host = fixture.componentInstance;
  const root: HTMLElement = fixture.nativeElement.querySelectorAll('ds-timepicker')[index];
  const outside: HTMLButtonElement = fixture.nativeElement.querySelector('#outside');
  const clock = root.querySelector<HTMLButtonElement>('.clock')!;
  const inputs = () => Array.from(root.querySelectorAll('input'));
  const values = () => inputs().map(input => input.value);
  const type = (i: number, value: string) => {
    const input = inputs()[i];
    input.focus();
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  return { fixture, host, root, inputs, values, type, clock, outside };
}

function key(el: Element, key: string) {
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe('DsTimepickerComponent', () => {
  it('distinguishes empty, midnight and the last second of the day', () => {
    const { host, fixture, values } = setup();
    expect(values()).toEqual(['', '']);
    host.time = 0;
    fixture.detectChanges();
    expect(values()).toEqual(['00', '00']);
    host.seconds = true;
    host.time = 86399;
    fixture.detectChanges();
    expect(values()).toEqual(['23', '59', '59']);
    host.time = 86400;
    fixture.detectChanges();
    expect(values()).toEqual(['', '', '']);
  });

  it('moves between parts, clamps values and reports focus for the group', () => {
    const { host, fixture, inputs, type, outside, values } = setup();
    host.seconds = true;
    fixture.detectChanges();
    type(0, '12');
    expect(document.activeElement).toBe(inputs()[1]);
    type(1, '74');
    expect(document.activeElement).toBe(inputs()[2]);
    type(2, 'x8');
    outside.focus();
    fixture.detectChanges();
    expect(values()).toEqual(['12', '59', '08']);
    expect(host.time).toBe(12 * 3600 + 59 * 60 + 8);
    expect([host.focusCount, host.blurCount]).toEqual([1, 1]);
  });

  it('normalizes the DOM even if clamping preserves the previous model value', () => {
    const { host, fixture, values, type } = setup();
    host.time = 23 * 3600;
    fixture.detectChanges();
    type(0, '99');
    expect(values()).toEqual(['23', '00']);
    expect(host.time).toBe(23 * 3600);
  });

  it('ignores a non-digit replacing selected text without publishing a change', () => {
    const { host, fixture, values, type, outside } = setup(1);
    host.control.setValue(8 * 3600);
    fixture.detectChanges();
    type(0, 'x');
    outside.focus();
    fixture.detectChanges();
    expect(values()).toEqual(['08', '00']);
    expect(host.changes).toEqual([]);
    expect(host.control.pristine).toBeTrue();
  });

  it('does not restore stale seconds when precision changes during input', () => {
    const { host, fixture, type, values } = setup();
    host.time = 3661;
    fixture.detectChanges();
    type(0, '02');
    host.seconds = true;
    fixture.detectChanges();
    expect(values()).toEqual(['02', '01', '00']);
    expect(host.time).toBe(7260);
  });

  it('keeps hidden seconds on focus and clears them only on edit', () => {
    const { host, fixture, inputs, outside, type } = setup();
    host.time = 3661;
    fixture.detectChanges();
    inputs()[0].focus();
    outside.focus();
    expect(host.time).toBe(3661);
    type(1, '2');
    outside.focus();
    expect(host.time).toBe(3720);
    type(0, '');
    type(1, '');
    outside.focus();
    expect(host.time).toBeNull();
  });

  it('wraps individual parts with arrows and commits the last part with Enter', () => {
    const { host, inputs, type, fixture } = setup();
    key(inputs()[0], 'ArrowDown');
    key(inputs()[1], 'ArrowDown');
    fixture.detectChanges();
    expect(host.time).toBe(86340);
    key(inputs()[0], 'ArrowUp');
    expect(host.time).toBe(3540);
    type(1, '4');
    key(inputs()[1], 'Enter');
    expect(host.time).toBe(240);
  });

  it('supports reactive forms, reset, disabled and error precedence without echoing writes', () => {
    const { host, fixture, root, clock, inputs, values, type, outside } = setup(1);
    const field = root.querySelector('.field')!;
    expect(field.getAttribute('data-ds-field')).toBe('warning');
    host.control.markAsTouched();
    fixture.detectChanges();
    expect(field.getAttribute('data-ds-field')).toBe('error');
    expect(inputs()[0].getAttribute('aria-invalid')).toBe('true');
    host.control.reset(0);
    fixture.detectChanges();
    expect(host.changes).toEqual([]);
    type(0, '08');
    expect(host.control.touched).toBeFalse();
    outside.focus();
    expect(host.control.touched).toBeTrue();
    expect(host.control.value).toBe(28800);
    host.control.reset({ value: null, disabled: true });
    fixture.detectChanges();
    expect(values()).toEqual(['', '']);
    expect(host.changes).toEqual([28800]);
    expect(inputs().every(el => el.disabled) && clock.disabled).toBeTrue();
    expect(field.getAttribute('data-ds-field')).toBe('default');
  });

  it('uses ngModel in an embedded field', async () => {
    const { fixture, host, root, values, type, outside } = setup(2);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(root.querySelector('[data-ds-field]')).toBeNull();
    expect(values()).toEqual(['01', '00']);
    type(1, '45');
    outside.focus();
    expect(host.other).toBe(6300);
  });

  it('keeps null on opening, selects by column, and closes when disabled', async () => {
    const { host, fixture, root, clock } = setup();
    host.seconds = true;
    fixture.detectChanges();
    clock.click();
    await new Promise<void>(resolve => root.querySelector('ds-panel')!.addEventListener('toggle', () => resolve(), { once: true }));
    fixture.detectChanges();
    const lists = root.querySelectorAll('[role="listbox"]');
    expect(lists.length).toBe(3);
    expect(host.time).toBeNull();
    expect(document.activeElement).toBe(lists[0].children[0]);
    key(lists[0].children[0], 'End');
    (lists[1].children[3] as HTMLButtonElement).click();
    key(lists[2].children[0], 'ArrowUp');
    fixture.detectChanges();
    expect(host.time).toBe(23 * 3600 + 3 * 60 + 59);
    expect(clock.getAttribute('aria-expanded')).toBe('true');
    host.disabled = true;
    fixture.detectChanges();
    expect(root.querySelector(':popover-open')).toBeNull();
  });

  it('updates translated part and trigger labels at runtime', () => {
    const locale = signal('ru');
    TestBed.configureTestingModule({ providers: [provideDsLocale({
      locale, translations: { timepicker: { hours: 'Часы начала', minutes: '  ' } },
    })] });
    const { clock, inputs, fixture } = setup();
    expect(inputs()[0].getAttribute('aria-label')).toBe('Часы начала');
    expect(inputs()[1].getAttribute('aria-label')).toBe('Минуты');
    locale.set('en');
    fixture.detectChanges();
    expect(inputs()[1].getAttribute('aria-label')).toBe('Minutes');
    expect(clock.getAttribute('aria-label')).toBe('Select time');
  });
});
