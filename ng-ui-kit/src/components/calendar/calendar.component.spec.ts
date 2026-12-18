import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LocalDate } from '@js-joda/core';
import { provideDsLocale } from '../../locale/locale.service';
import { DsCalendarComponent } from './calendar.component';

@Component({
  imports: [DsCalendarComponent],
  template: `
    <ng-template #details let-date let-selected="selected" let-disabled="disabled">
      {{ date.dayOfMonth() }} / {{ selected }} / {{ disabled }}
    </ng-template>
    <ds-calendar [selected]="date" [maxDate]="date" [dayContent]="details" />
    <ds-calendar [selected]="date" [dayContent]="details" />
  `,
})
class Host {
  readonly date = LocalDate.of(2024, 2, 10);
}

describe('DsCalendar', () => {
  function setup(date = '2024-02-29') {
    const fixture = TestBed.createComponent(DsCalendarComponent);
    const calendar = fixture.componentInstance;
    const root: HTMLElement = fixture.nativeElement;
    const input = (key: string, value: unknown) => fixture.componentRef.setInput(key, value);
    const day = (date: string) => root.querySelector<HTMLButtonElement>('[data-date="' + date + '"]')!;
    const press = async (date: string, key: string) => {
      day(date).focus();
      day(date).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      fixture.detectChanges();
      await fixture.whenStable();
    };
    input('selected', LocalDate.parse(date));
    fixture.detectChanges();
    return { fixture, calendar, root, input, day, press };
  }

  it('starts on Monday, leaves adjacent days blank and supports four, five and six weeks', () => {
    const { fixture, root, input } = setup();
    const rows = () => root.querySelectorAll('tbody tr').length;
    expect(root.querySelector('th')?.getAttribute('aria-label')).toBe('Monday');
    expect(rows()).toBe(5);
    expect(root.querySelectorAll('button').length).toBe(29);
    expect(root.querySelectorAll('tbody td')[3].textContent?.trim()).toBe('1');
    input('month', LocalDate.of(2021, 2, 1));
    fixture.detectChanges();
    expect(rows()).toBe(4);
    input('fixedSixWeeks', '');
    fixture.detectChanges();
    expect(rows()).toBe(6);
    expect(root.querySelectorAll('button').length).toBe(28);
    input('fixedSixWeeks', false);
    input('month', LocalDate.of(2021, 5, 1));
    fixture.detectChanges();
    expect(rows()).toBe(6);
    expect(root.querySelectorAll('tbody td:empty').length).toBe(11);
  });

  it('shows today by default and supports explicit null and a custom date', () => {
    const now = LocalDate.now();
    const { fixture, root, input, day } = setup(now.toString());
    expect(day(now.toString()).getAttribute('aria-current')).toBe('date');
    input('today', null);
    fixture.detectChanges();
    expect(root.querySelector('[aria-current]')).toBeNull();
    input('today', now.withDayOfMonth(2));
    fixture.detectChanges();
    expect(day(now.withDayOfMonth(2).toString()).getAttribute('aria-current')).toBe('date');
  });

  it('leaves the range under parent control and enforces inclusive bounds and the filter', () => {
    const { fixture, calendar, day, input } = setup();
    const range = { start: LocalDate.of(2024, 2, 9), end: LocalDate.of(2024, 2, 13) };
    input('range', range);
    input('selected', null);
    input('minDate', range.start);
    input('maxDate', range.end);
    input('dateFilter', (d: LocalDate) => d.dayOfMonth() !== 11);
    fixture.detectChanges();
    const choices: string[] = [];
    calendar.selectedChange.subscribe(value => choices.push(value.toString()));
    for (const n of [8, 9, 11, 13, 14]) day(LocalDate.of(2024, 2, n).toString()).click();
    expect(choices).toEqual(['2024-02-09', '2024-02-13']);
    expect(day('2024-02-11').getAttribute('aria-disabled')).toBe('true');
    expect(day('2024-02-10').parentElement?.getAttribute('aria-selected')).toBe('true');
    expect(day('2024-02-09').classList.contains('range-start')).toBeTrue();
    expect(calendar.range()).toBe(range);
  });

  it('keeps focus in the month at either limit without blocking unavailable days inside it', async () => {
    const { fixture, calendar, input, day, press } = setup('2024-02-15');
    input('minDate', LocalDate.of(2024, 2, 10));
    input('maxDate', LocalDate.of(2024, 2, 25));
    fixture.detectChanges();
    const changed = jasmine.createSpy();
    calendar.monthChange.subscribe(changed);
    for (const [date, key] of [
      ['2024-02-01', 'ArrowLeft'], ['2024-02-29', 'ArrowRight'],
      ['2024-02-01', 'Home'], ['2024-02-29', 'End'],
      ['2024-02-15', 'PageUp'], ['2024-02-15', 'PageDown'],
    ]) {
      await press(date, key);
      expect(document.activeElement).toBe(day(date));
    }
    await press('2024-02-10', 'ArrowLeft');
    expect(document.activeElement).toBe(day('2024-02-09'));
    expect(changed).not.toHaveBeenCalled();
  });

  it('moves focus across months and clamps page navigation without changing the selection', async () => {
    const { day, calendar, press, root, input } = setup('2024-01-31');
    const changes: string[] = [];
    const select = jasmine.createSpy();
    calendar.selectedChange.subscribe(select);
    calendar.monthChange.subscribe(month => {
      input('month', month);
      changes.push(month.toString());
    });
    await press('2024-01-31', 'PageDown');
    expect(document.activeElement).toBe(day('2024-02-29'));
    await press('2024-02-29', 'ArrowRight');
    expect(document.activeElement).toBe(day('2024-03-01'));
    await press('2024-03-01', 'Home');
    expect(document.activeElement).toBe(day('2024-02-26'));
    await press('2024-02-26', 'End');
    expect(document.activeElement).toBe(day('2024-03-03'));
    expect(root.querySelectorAll('button[tabindex="0"]').length).toBe(1);
    expect(changes).toEqual(['2024-02-01', '2024-03-01', '2024-02-01', '2024-03-01']);
    expect(select).not.toHaveBeenCalled();
    expect(calendar.selected()?.toString()).toBe('2024-01-31');
  });

  it('supports external navigation, focus restoration, previews and an annual boundary', async () => {
    const { fixture, calendar, day, input, press } = setup();
    const preview = jasmine.createSpy();
    calendar.datePreview.subscribe(preview);
    calendar.showDate(LocalDate.of(2024, 12, 1));
    fixture.detectChanges();
    expect(calendar.navigationDate.toString()).toBe('2024-12-01');
    expect(document.activeElement).not.toBe(day('2024-12-01'));
    day('2024-12-11').dispatchEvent(new Event('pointerenter'));
    expect(preview).toHaveBeenCalledWith(LocalDate.of(2024, 12, 11));
    input('annualYear', 2024);
    input('focusDate', LocalDate.of(2024, 12, 31));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement).toBe(day('2024-12-31'));
    expect(preview).toHaveBeenCalledWith(LocalDate.of(2024, 12, 31));
    await press('2024-12-31', 'ArrowRight');
    expect(document.activeElement).toBe(day('2024-01-01'));
    expect(day('2024-01-01').getAttribute('aria-label')).not.toContain('2024');
  });

  it('reacts to locale and name overrides without moving the week start or the selected date', () => {
    const locale = signal('ru-RU');
    const labels = signal({ months: ['', 'Месяц 2'], weekdays: ['Пон.'], weekdayLabels: ['Первый день'] });
    TestBed.configureTestingModule({ providers: [provideDsLocale({ locale, calendar: labels })] });
    const { fixture, root, day } = setup();
    expect(root.querySelector('th')?.textContent?.trim()).toBe('Пон.');
    expect(root.querySelector('th')?.getAttribute('aria-label')).toBe('Первый день');
    expect(root.querySelector('table')?.getAttribute('aria-label')).toContain('Месяц 2');
    labels.set({ months: [], weekdays: [], weekdayLabels: [] });
    fixture.detectChanges();
    expect(day('2024-02-29').getAttribute('aria-label')).toContain('февраля');
    locale.set('en-US');
    fixture.detectChanges();
    expect(day('2024-02-29').getAttribute('aria-label')).toBe('February 29, 2024');
    expect(root.querySelector('th')?.getAttribute('aria-label')).toBe('Monday');
  });

  it('projects day details with an independent description for each calendar', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const [a, b] = Array.from(root.querySelectorAll('[data-date="2024-02-10"]'));
    expect(a.getAttribute('aria-describedby')).not.toBe(b.getAttribute('aria-describedby'));
    expect(a.querySelector('span')?.textContent?.trim()).toBe('10 / true / false');
    expect(root.querySelector('[data-date="2024-02-11"] span')?.textContent?.trim()).toBe('11 / false / true');
  });
});
