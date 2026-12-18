import { provideDsLocale } from '../../locale/locale.service';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocalDate } from '@js-joda/core';
import { DsDatepickerComponent } from './datepicker.component';

describe('DsDatepicker navigation views', () => {
  let fixture: ComponentFixture<DsDatepickerComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DsDatepickerComponent],
      providers: [provideDsLocale({ locale: 'ru' })],
    }).compileComponents();
    fixture = TestBed.createComponent(DsDatepickerComponent);
    fixture.componentRef.setInput('anchorMonth', LocalDate.of(2026, 9, 15));
    fixture.nativeElement.style.setProperty('--ds-control-h', '36px');
    fixture.nativeElement.style.setProperty('--ds-gap-2xs', '2px');
    fixture.nativeElement.style.setProperty('--ds-gap-xs', '4px');
    fixture.nativeElement.style.setProperty('--ds-text-12', '12px');
    fixture.nativeElement.style.setProperty('--ds-lh-snug', '1.35');
    fixture.componentRef.setInput('mobileLayout', false);
    fixture.detectChanges();
  });
  function click(selector: string): void {
    (fixture.nativeElement.querySelector(selector) as HTMLButtonElement).click();
    fixture.detectChanges();
  }
  it('navigates years and months without selecting until a day is clicked', () => {
    const changed = jasmine.createSpy('changed');
    fixture.componentInstance.selected.subscribe(changed);
    click('.title-button:last-child');
    expect(fixture.nativeElement.querySelectorAll('[data-period]').length).toBe(12);
    click('[data-period="2027"]');
    expect(fixture.nativeElement.querySelectorAll('[data-period]').length).toBe(12);
    click('[data-period="2"]');
    expect(changed).not.toHaveBeenCalled();
    expect(fixture.componentInstance.selected()).toBeNull();
    click('[data-date="2027-02-15"]');
    expect(changed).toHaveBeenCalledOnceWith({ start: LocalDate.of(2027, 2, 15), end: LocalDate.of(2027, 2, 15) });
  });
  it('disables empty periods using inclusive boundaries and the date filter', () => {
    fixture.componentRef.setInput('startView', 'year');
    fixture.componentRef.setInput('minDate', LocalDate.of(2026, 9, 15));
    fixture.componentRef.setInput('maxDate', LocalDate.of(2028, 2, 10));
    fixture.componentRef.setInput('dateFilter', (date: LocalDate) => date.equals(LocalDate.of(2027, 2, 1)));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-period="2026"]').getAttribute('aria-disabled')).toBe('true');
    click('[data-period="2026"]');
    expect(fixture.nativeElement.querySelectorAll('[data-period]').length).toBe(12);
    click('[data-period="2027"]');
    expect(fixture.nativeElement.querySelector('[data-period="1"]').getAttribute('aria-disabled')).toBe('true');
    expect(fixture.nativeElement.querySelector('[data-period="2"]').getAttribute('aria-disabled')).toBe('false');
    fixture.componentRef.setInput('dateFilter', null);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-period="1"]').getAttribute('aria-disabled')).toBe('false');
  });
  it('blocks pages before minDate and supports twelve-year keyboard movement', () => {
    fixture.componentRef.setInput('startView', 'year');
    fixture.componentRef.setInput('minDate', LocalDate.of(2026, 9, 15));
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('[data-period="2026"]') as HTMLButtonElement;
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-period="2026"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.navigation-slot button').disabled).toBeTrue();
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement?.getAttribute('data-period')).toBe('2038');
    expect(fixture.componentInstance.selected()).toBeNull();
    click('.navigation-slot button');
    expect(fixture.nativeElement.querySelector('[data-period="2026"]')).not.toBeNull();
  });
  it('preserves body height across views and does not manufacture a selection for an empty field', () => {
    const height = () => fixture.nativeElement.querySelector('.calendar-body').getBoundingClientRect().height;
    const initial = height();
    expect(initial).toBeGreaterThan(0);
    click('.title-button:first-child');
    expect(Math.abs(height() - initial)).toBeLessThan(1);
    expect(fixture.nativeElement.querySelectorAll('.selected').length).toBe(0);
    click('.title-button:last-child');
    expect(Math.abs(height() - initial)).toBeLessThan(1);
    click('[data-period="2026"]');
    click('[data-period="2"]');
    expect(Math.abs(height() - initial)).toBeLessThan(1);
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBeLessThan(6);
  });

  it('moves the keyboard focus into a partially available previous year page', () => {
    fixture.componentRef.setInput('minDate', LocalDate.of(2020, 9, 1));
    fixture.componentRef.setInput('maxDate', LocalDate.of(2037, 12, 31));
    fixture.componentRef.setInput('startView', 'year');
    fixture.detectChanges();
    fixture.nativeElement
      .querySelector('[data-period="2026"]')
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement?.getAttribute('data-period')).toBe('2020');
    expect(fixture.nativeElement.querySelector('[data-period="2014"]').getAttribute('aria-disabled')).toBe('true');
    expect(fixture.componentInstance.selected()).toBeNull();
  });
  it('opens one four-column year screen for both calendars', () => {
    fixture.componentRef.setInput('viewMode', 'double');
    fixture.componentRef.setInput('startView', 'year');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('table').length).toBe(2);
    expect(fixture.nativeElement.querySelectorAll('.period-grid').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('.period-row').length).toBe(3);
    expect(fixture.nativeElement.querySelector('.period-row').children.length).toBe(4);
    expect(fixture.nativeElement.querySelector('.day-months').hasAttribute('inert')).toBeTrue();
  });

  it('keeps both month/year headers and marks only the active side across period views', () => {
    fixture.componentRef.setInput('viewMode', 'double');
    fixture.componentRef.setInput('anchorMonth', LocalDate.of(2026, 12, 1));
    fixture.detectChanges();
    const changed = jasmine.createSpy('changed');
    fixture.componentInstance.selected.subscribe(changed);
    click('.day-months .month:last-child .title-button:last-child');
    const titles = () => Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.calendar-title'));
    expect(titles()[0].textContent).toContain('декабрь');
    expect(titles()[0].textContent).toContain('2026');
    expect(titles()[1].textContent).toContain('январь');
    expect(titles()[1].textContent).toContain('2027');
    expect(fixture.nativeElement.querySelectorAll('.title-button[aria-pressed="true"]').length).toBe(1);
    expect(titles()[1].querySelector('[aria-pressed="true"]')?.textContent?.trim()).toBe('2027');
    click('.headers .month:first-child .title-button:first-child');
    expect(titles()[0].querySelector('[aria-pressed="true"]')?.textContent?.trim()).toBe('декабрь');
    expect(titles()[1].querySelector('[aria-pressed="true"]')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('[data-period]').length).toBe(12);
    click('.headers .month:first-child .title-button:last-child');
    click('[data-period="2025"]');
    expect(titles()[0].textContent).toContain('2025');
    expect(titles()[0].querySelector('[aria-pressed="true"]')?.textContent?.trim()).toBe('декабрь');
    expect(changed).not.toHaveBeenCalled();
  });

  it('keeps month and year available for an initial single year view with bounds', () => {
    fixture.componentRef.setInput('maxDate', LocalDate.of(2026, 9, 30));
    fixture.componentRef.setInput('startView', 'year');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.title-button').length).toBe(2);
    expect(fixture.nativeElement.querySelector('.calendar-title').textContent).toContain('сентябрь');
    click('.title-button:first-child');
    expect(fixture.nativeElement.querySelector('[data-period="10"]').getAttribute('aria-disabled')).toBe('true');
    expect(fixture.nativeElement.querySelector('.title-button:first-child').getAttribute('aria-pressed')).toBe('true');
    expect(fixture.componentInstance.selected()).toBeNull();
  });

  it('returns to the original days on a repeated active header click without applying navigation', () => {
    const changed = jasmine.createSpy('changed');
    fixture.componentInstance.selected.subscribe(changed);
    click('.title-button:last-child');
    click('.navigation-slot:first-child button');
    click('.title-button:last-child');
    expect(fixture.nativeElement.querySelector('.period-grid')).toBeNull();
    expect(fixture.nativeElement.querySelector('[data-date="2026-09-15"]')).not.toBeNull();
    expect(changed).not.toHaveBeenCalled();
  });

  for (const startView of ['month', 'year']) {
    it('does not invent a return to days from an initial ' + startView + ' screen', () => {
      fixture.componentRef.setInput('startView', startView);
      fixture.detectChanges();
      click(startView === 'month' ? '.title-button:first-child' : '.title-button:last-child');
      expect(fixture.nativeElement.querySelector('.period-grid')).not.toBeNull();
      expect(fixture.componentInstance.selected()).toBeNull();
    });
  }

  it('switches the active header side before allowing a repeated click to return', () => {
    fixture.componentRef.setInput('viewMode', 'double');
    fixture.detectChanges();
    click('.day-months .month:first-child .title-button:last-child');
    click('.headers .month:last-child .title-button:last-child');
    expect(fixture.nativeElement.querySelector('.period-grid')).not.toBeNull();
    click('.headers .month:last-child .title-button:last-child');
    expect(fixture.nativeElement.querySelector('.period-grid')).toBeNull();
    expect(fixture.componentInstance.selected()).toBeNull();
  });

  it('hides unavailable navigation without collapsing its slot', () => {
    fixture.componentRef.setInput('maxDate', LocalDate.of(2026, 9, 30));
    fixture.detectChanges();
    const next = fixture.nativeElement.querySelector('.navigation-slot:last-child button') as HTMLButtonElement;
    expect(next.disabled).toBeTrue();
    expect(getComputedStyle(next).visibility).toBe('hidden');
    expect(next.parentElement?.classList.contains('navigation-slot')).toBeTrue();
  });

  it('returns the chosen month to the right pane without selecting a range', () => {
    fixture.componentRef.setInput('viewMode', 'double');
    fixture.componentRef.setInput('selectionMode', 'range');
    fixture.detectChanges();
    const changed = jasmine.createSpy('changed');
    fixture.componentInstance.selected.subscribe(changed);
    click('.day-months .month:last-child .title-button:first-child');
    click('[data-period="6"]');
    const tables = fixture.nativeElement.querySelectorAll('table');
    expect(tables[0].getAttribute('aria-label')).toContain('2026');
    expect(tables[0].querySelector('[data-date="2026-05-01"]')).not.toBeNull();
    expect(tables[1].querySelector('[data-date="2026-06-01"]')).not.toBeNull();
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-06-01');
    expect(changed).not.toHaveBeenCalled();
  });

  it('keeps a partly selected range when navigating through months', () => {
    fixture.componentRef.setInput('selectionMode', 'range');
    fixture.detectChanges();
    click('[data-date="2026-09-15"]');
    click('.title-button:first-child');
    click('[data-period="10"]');
    click('[data-date="2026-10-02"]');
    expect(fixture.componentInstance.selected()).toEqual({
      start: LocalDate.of(2026, 9, 15),
      end: LocalDate.of(2026, 10, 2),
    });
  });

  it('allows returning through year pages despite the parent disabling the day arrow', () => {
    fixture.componentRef.setInput('minDate', LocalDate.of(2026, 9, 1));
    fixture.componentRef.setInput('previousDisabled', true);
    fixture.componentRef.setInput('startView', 'year');
    fixture.detectChanges();
    click('.navigation-slot:last-child button');
    expect(fixture.nativeElement.querySelector('[data-period="2038"]')).not.toBeNull();
    click('.navigation-slot:first-child button');
    expect(fixture.nativeElement.querySelector('[data-period="2026"]')).not.toBeNull();
    expect(fixture.componentInstance.selected()).toBeNull();
  });

  it('anchors the last year page to maxDate and never invents a selection', () => {
    fixture.componentRef.setInput('maxDate', LocalDate.of(2026, 9, 30));
    fixture.componentRef.setInput('startView', 'year');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-period="2015"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('[data-period="2026"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.navigation-slot:last-child button').disabled).toBeTrue();
    expect(fixture.componentInstance.selected()).toBeNull();
  });

  it('moves the header to the parent and preserves the navigation day across the year boundary', () => {
    fixture.componentRef.setInput('anchorMonth', LocalDate.of(2025, 12, 1));
    fixture.detectChanges();
    click('[data-date="2025-12-31"]');
    const changed = jasmine.createSpy('changed');
    fixture.componentInstance.selected.subscribe(changed);
    expect(fixture.nativeElement.querySelector('ds-calendar .calendar-header')).toBeNull();
    click('[aria-label="Следующий месяц"]');
    expect(fixture.nativeElement.querySelector('[data-date="2026-01-31"]').tabIndex).toBe(0);
    click('[aria-label="Следующий месяц"]');
    expect(fixture.nativeElement.querySelector('[data-date="2026-02-28"]').tabIndex).toBe(0);
    expect(fixture.componentInstance.selected()!.start).toEqual(LocalDate.of(2025, 12, 31));
    expect(changed).not.toHaveBeenCalled();
  });

  it('uses the keyboard navigation month when opening the parent period views', () => {
    fixture.nativeElement
      .querySelector('[data-date="2026-09-30"]')
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    click('.title-button:first-child');
    expect(document.activeElement?.getAttribute('data-period')).toBe('10');
    click('[data-period="11"]');
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-11-01');
    expect(fixture.componentInstance.selected()).toBeNull();
  });
});

describe('DsDatepicker header locale', () => {
  it('uses the injected locale for the relocated header', async () => {
    await TestBed.configureTestingModule({
      imports: [DsDatepickerComponent],
      providers: [provideDsLocale({ locale: 'en', translations: { datepicker: { previousMonth: 'Back' } } })],
    }).compileComponents();
    const fixture = TestBed.createComponent(DsDatepickerComponent);
    fixture.componentRef.setInput('anchorMonth', LocalDate.of(2024, 2, 1));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.calendar-title').textContent).toContain('February');
    expect(fixture.nativeElement.querySelector('[aria-label="Back"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('[aria-label="Next month"]')).not.toBeNull();
  });
});
