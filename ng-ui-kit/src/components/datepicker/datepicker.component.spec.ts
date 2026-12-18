import { provideDsLocale } from '../../locale/locale.service';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LocalDate } from '@js-joda/core';
import { DsDatepickerComponent } from './datepicker.component';
import { DsCalendarComponent } from '../calendar/calendar.component';

describe('DsDatepickerComponent', () => {
  let fixture: ComponentFixture<DsDatepickerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DsDatepickerComponent],
      providers: [provideDsLocale({ locale: 'ru' })],
    }).compileComponents();
    fixture = TestBed.createComponent(DsDatepickerComponent);
    fixture.componentRef.setInput('mobileLayout', false);
    fixture.componentRef.setInput('viewMode', 'double');
    fixture.componentRef.setInput('selectionMode', 'range');
    fixture.componentRef.setInput('anchorMonth', LocalDate.of(2026, 1, 15));
    fixture.detectChanges();
  });

  function calendars(): DsCalendarComponent[] {
    return fixture.debugElement.queryAll(By.directive(DsCalendarComponent)).map((item) => item.componentInstance);
  }

  function click(date: string): void {
    fixture.nativeElement.querySelector(`[data-date="${date}"]`).click();
    fixture.detectChanges();
  }

  it('replaces only the end on every fixed-start click and respects independent limits', () => {
    const fixed = LocalDate.of(2026, 1, 10);
    fixture.componentRef.setInput('fixedStartDate', fixed);
    fixture.componentRef.setInput('maxDate', LocalDate.of(2026, 1, 25));
    fixture.detectChanges();
    const started = jasmine.createSpy('started');
    fixture.componentInstance.selectionStarted.subscribe(started);
    expect(fixture.nativeElement.querySelector('[data-date="2026-01-09"]').getAttribute('aria-disabled')).toBe('true');
    click('2026-01-15');
    expect(fixture.componentInstance.selected()).toEqual({ start: fixed, end: LocalDate.of(2026, 1, 15) });
    click('2026-01-20');
    expect(fixture.componentInstance.selected()).toEqual({ start: fixed, end: LocalDate.of(2026, 1, 20) });
    expect(started).not.toHaveBeenCalled();
    click('2026-01-26');
    expect(fixture.componentInstance.selected()!.end).toEqual(LocalDate.of(2026, 1, 20));
    fixture.componentRef.setInput('minDate', LocalDate.of(2026, 1, 12));
    fixture.detectChanges();
    click('2026-01-22');
    expect(fixture.componentInstance.selected()!.start).toEqual(fixed);
    expect(fixture.componentInstance.selected()!.end).toEqual(LocalDate.of(2026, 1, 20));
  });

  it('marks the supplied today without selecting it and removes the optional mark', () => {
    fixture.componentRef.setInput('today', null);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[aria-current="date"]')).toBeNull();
    const today = LocalDate.of(2026, 2, 15);
    fixture.componentRef.setInput('today', today);
    fixture.detectChanges();
    const marked = fixture.nativeElement.querySelector('[aria-current="date"]') as HTMLButtonElement;
    expect(marked.dataset['date']).toBe('2026-02-15');
    expect(fixture.componentInstance.selected()).toBeNull();
    click('2026-02-15');
    click('2026-02-15');
    expect(marked.classList.contains('selected')).toBeTrue();
    expect(marked.getAttribute('aria-current')).toBe('date');
    fixture.componentRef.setInput('today', null);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[aria-current="date"]')).toBeNull();
  });

  it('disables the outer arrows without changing the selected value', () => {
    fixture.componentRef.setInput('previousDisabled', true);
    fixture.componentRef.setInput('nextDisabled', true);
    fixture.detectChanges();
    const arrows = fixture.nativeElement.querySelectorAll('.navigation-slot button');
    expect(arrows.length).toBe(2);
    expect(arrows[0].disabled).toBeTrue();
    expect(arrows[1].disabled).toBeTrue();
    arrows[0].click();
    arrows[1].click();
    fixture.detectChanges();
    expect(calendars()[0].month()).toEqual(LocalDate.of(2026, 1, 1));
    expect(fixture.componentInstance.selected()).toBeNull();
    fixture.componentRef.setInput('nextDisabled', false);
    fixture.detectChanges();
    arrows[1].click();
    fixture.detectChanges();
    expect(calendars()[0].month()).toEqual(LocalDate.of(2026, 2, 1));
  });

  it('positions the anchor on either side, including the year boundary', () => {
    expect(calendars()[0].month()).toEqual(LocalDate.of(2026, 1, 1));
    expect(calendars()[1].month()).toEqual(LocalDate.of(2026, 2, 1));
    fixture.componentRef.setInput('anchorPosition', 'right');
    fixture.detectChanges();
    expect(calendars()[0].month()).toEqual(LocalDate.of(2025, 12, 1));
    expect(calendars()[1].month()).toEqual(LocalDate.of(2026, 1, 1));
  });

  it('completes reverse selection across calendars only on the second click', () => {
    const selected = jasmine.createSpy('selected');
    fixture.componentInstance.selected.subscribe(selected);
    click('2026-02-15');
    expect(selected).not.toHaveBeenCalled();
    expect(fixture.componentInstance.selected()).toBeNull();
    click('2026-01-10');
    expect(selected).toHaveBeenCalledOnceWith({ start: LocalDate.of(2026, 1, 10), end: LocalDate.of(2026, 2, 15) });
    expect(fixture.componentInstance.selected()).toEqual({
      start: LocalDate.of(2026, 1, 10),
      end: LocalDate.of(2026, 2, 15),
    });
    expect(fixture.nativeElement.querySelectorAll('.in-range').length).toBe(37);
  });

  it('previews a reverse range without emitting it', () => {
    click('2026-02-15');
    fixture.nativeElement.querySelector('[data-date="2026-01-30"]').dispatchEvent(new Event('pointerenter'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.in-range').length).toBe(17);
    expect(fixture.nativeElement.querySelector('[data-date="2026-01-30"]').classList.contains('selected')).toBeTrue();
  });

  it('moves between visible months but respects blocked arrows at the outer edges', () => {
    fixture.componentRef.setInput('previousDisabled', true);
    fixture.componentRef.setInput('nextDisabled', true);
    fixture.detectChanges();
    const ranges = jasmine.createSpy();
    fixture.componentInstance.visibleRangeChange.subscribe(ranges);
    const press = (date: string, key: string, target: string) => {
      const button = fixture.nativeElement.querySelector(`[data-date="${date}"]`);
      button.focus();
      button.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      fixture.detectChanges();
      expect(document.activeElement?.getAttribute('data-date')).toBe(target);
    };
    press('2026-01-31', 'ArrowRight', '2026-02-01');
    press('2026-02-01', 'ArrowLeft', '2026-01-31');
    press('2026-01-01', 'PageUp', '2026-01-01');
    press('2026-02-28', 'ArrowRight', '2026-02-28');
    expect(ranges).not.toHaveBeenCalled();
    expect(fixture.componentInstance.selected()).toBeNull();
  });

  it('moves the adjacent months together from either calendar', () => {
    const buttons = fixture.nativeElement.querySelectorAll('[aria-label="Следующий месяц"]');
    expect(buttons.length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('[aria-label="Предыдущий месяц"]')).toHaveSize(1);
    buttons[0].click();
    fixture.detectChanges();
    expect(calendars()[0].month()).toEqual(LocalDate.of(2026, 2, 1));
    expect(calendars()[1].month()).toEqual(LocalDate.of(2026, 3, 1));
  });

  it('starts a new draft after an externally confirmed range', () => {
    fixture.componentRef.setInput('selected', { start: LocalDate.of(2026, 1, 1), end: LocalDate.of(2026, 1, 5) });
    fixture.detectChanges();
    click('2026-01-20');
    expect(fixture.nativeElement.querySelectorAll('.in-range').length).toBe(1);
  });

  it('defaults to a single month and completes selection with one click', () => {
    const defaults = TestBed.createComponent(DsDatepickerComponent);
    defaults.componentRef.setInput('anchorMonth', LocalDate.of(2026, 1, 1));
    defaults.detectChanges();
    expect(defaults.componentInstance.viewMode()).toBe('single');
    expect(defaults.componentInstance.selectionMode()).toBe('single');
    expect(defaults.debugElement.queryAll(By.directive(DsCalendarComponent)).length).toBe(1);
    const listener = jasmine.createSpy('selected');
    defaults.componentInstance.selected.subscribe(listener);
    defaults.nativeElement.querySelector('[data-date="2026-01-12"]').click();
    expect(listener).toHaveBeenCalledOnceWith({ start: LocalDate.of(2026, 1, 12), end: LocalDate.of(2026, 1, 12) });
    defaults.detectChanges();
    expect(defaults.componentInstance.selected()).toEqual({
      start: LocalDate.of(2026, 1, 12),
      end: LocalDate.of(2026, 1, 12),
    });
    expect(defaults.nativeElement.querySelector('[data-date="2026-01-12"]').classList.contains('selected')).toBeTrue();
    defaults.destroy();
  });

  it('supports a single click while displaying two months', () => {
    fixture.componentRef.setInput('selectionMode', 'single');
    fixture.detectChanges();
    const listener = jasmine.createSpy('selected');
    fixture.componentInstance.selected.subscribe(listener);
    click('2026-02-12');
    expect(calendars().length).toBe(2);
    expect(listener).toHaveBeenCalledOnceWith({ start: LocalDate.of(2026, 2, 12), end: LocalDate.of(2026, 2, 12) });
  });

  it('supports a reverse range with one month', () => {
    fixture.componentRef.setInput('viewMode', 'single');
    fixture.detectChanges();
    const listener = jasmine.createSpy('selected');
    fixture.componentInstance.selected.subscribe(listener);
    click('2026-01-20');
    expect(listener).not.toHaveBeenCalled();
    click('2026-01-10');
    expect(calendars().length).toBe(1);
    expect(listener).toHaveBeenCalledOnceWith({ start: LocalDate.of(2026, 1, 10), end: LocalDate.of(2026, 1, 20) });
  });

  it('discards an unfinished range when the selection mode changes', () => {
    click('2026-01-20');
    fixture.componentRef.setInput('selectionMode', 'single');
    fixture.detectChanges();
    fixture.componentRef.setInput('selectionMode', 'range');
    fixture.detectChanges();
    const listener = jasmine.createSpy('selected');
    fixture.componentInstance.selected.subscribe(listener);
    click('2026-01-10');
    expect(listener).not.toHaveBeenCalled();
  });
  it('rejects out-of-bounds clicks and allows both inclusive boundaries', () => {
    fixture.componentRef.setInput('selectionMode', 'single');
    fixture.componentRef.setInput('minDate', LocalDate.of(2026, 1, 10));
    fixture.componentRef.setInput('maxDate', LocalDate.of(2026, 1, 20));
    fixture.detectChanges();
    const listener = jasmine.createSpy('selected');
    fixture.componentInstance.selected.subscribe(listener);
    click('2026-01-09');
    click('2026-01-21');
    expect(listener).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[data-date="2026-01-09"]').getAttribute('aria-disabled')).toBe('true');
    click('2026-01-10');
    click('2026-01-20');
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('rejects filtered endpoints but permits filtered days inside a range', () => {
    fixture.componentRef.setInput('dateFilter', (date: LocalDate) => date.dayOfWeek().value() < 6);
    fixture.detectChanges();
    const listener = jasmine.createSpy('selected');
    fixture.componentInstance.selected.subscribe(listener);
    click('2026-01-10');
    expect(listener).not.toHaveBeenCalled();
    click('2026-01-09');
    click('2026-01-11');
    expect(listener).not.toHaveBeenCalled();
    click('2026-01-12');
    expect(listener).toHaveBeenCalledOnceWith({ start: LocalDate.of(2026, 1, 9), end: LocalDate.of(2026, 1, 12) });
  });

  it('drops a draft when limits change and blocks an inverted interval', () => {
    click('2026-01-10');
    fixture.componentRef.setInput('minDate', LocalDate.of(2026, 1, 15));
    fixture.detectChanges();
    const listener = jasmine.createSpy('selected');
    fixture.componentInstance.selected.subscribe(listener);
    click('2026-01-20');
    expect(listener).not.toHaveBeenCalled();
    fixture.componentRef.setInput('maxDate', LocalDate.of(2026, 1, 12));
    fixture.detectChanges();
    click('2026-01-18');
    expect(listener).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelectorAll('[data-date][aria-disabled="false"]').length).toBe(0);
  });

  it('does not preview a filtered endpoint', () => {
    fixture.componentRef.setInput('dateFilter', (date: LocalDate) => date.dayOfWeek().value() < 6);
    fixture.detectChanges();
    click('2026-01-09');
    fixture.nativeElement.querySelector('[data-date="2026-01-11"]').dispatchEvent(new Event('pointerenter'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.in-range').length).toBe(1);
  });
  it('allows a single-day range', () => {
    const date = LocalDate.of(2026, 1, 21);
    click(date.toString());
    click(date.toString());
    expect(fixture.componentInstance.selected()).toEqual({ start: date, end: date });
  });

  it('accepts an external reset without emitting and restarts the range draft', () => {
    click('2026-01-10');
    click('2026-01-20');
    click('2026-01-25');
    const listener = jasmine.createSpy('selected');
    fixture.componentInstance.selected.subscribe(listener);
    fixture.componentRef.setInput('selected', null);
    fixture.detectChanges();
    expect(listener).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelectorAll('.in-range').length).toBe(0);
    click('2026-01-12');
    expect(listener).not.toHaveBeenCalled();
    click('2026-01-15');
    expect(listener).toHaveBeenCalledOnceWith({ start: LocalDate.of(2026, 1, 12), end: LocalDate.of(2026, 1, 15) });
  });
});
