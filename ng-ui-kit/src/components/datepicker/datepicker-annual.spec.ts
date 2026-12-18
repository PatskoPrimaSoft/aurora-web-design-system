import { provideDsLocale } from '../../locale/locale.service';
import { TestBed } from '@angular/core/testing';
import { LocalDate } from '@js-joda/core';
import { DsDatepickerComponent } from './datepicker.component';

describe('DsDatepicker annual selection', () => {
  async function setup(year = 2026) {
    spyOn(LocalDate, 'now').and.returnValue(LocalDate.of(year, 9, 17));
    await TestBed.configureTestingModule({
      imports: [DsDatepickerComponent],
      providers: [provideDsLocale({ locale: 'ru' })],
    }).compileComponents();
    const fixture = TestBed.createComponent(DsDatepickerComponent);
    fixture.componentRef.setInput('dateMode', 'annual');
    fixture.componentRef.setInput('anchorMonth', LocalDate.of(2000, 12, 1));
    fixture.componentRef.setInput('selected', { start: LocalDate.of(2000, 12, 1), end: LocalDate.of(2000, 12, 1) });
    fixture.detectChanges();
    const click = (selector: string) => {
      (fixture.nativeElement.querySelector(selector) as HTMLButtonElement).click();
      fixture.detectChanges();
    };
    return { fixture, click };
  }

  it('projects the saved month/day onto this year and wraps both header arrows without emitting', async () => {
    const { fixture, click } = await setup();
    const changed = jasmine.createSpy('changed');
    fixture.componentInstance.selected.subscribe(changed);
    expect(fixture.nativeElement.querySelector('[data-date="2026-12-01"]').classList).toContain('selected');
    expect(fixture.nativeElement.querySelector('.calendar-title').textContent.trim()).toBe('декабрь');
    expect(fixture.nativeElement.querySelectorAll('.title-button').length).toBe(1);
    click('.navigation-slot:last-child button');
    expect(fixture.nativeElement.querySelector('[data-date="2026-01-01"]')).not.toBeNull();
    click('.navigation-slot:first-child button');
    expect(fixture.nativeElement.querySelector('[data-date="2026-12-31"]')).not.toBeNull();
    expect(changed).not.toHaveBeenCalled();
    expect(fixture.componentInstance.selected()!.start.year()).toBe(2000);
    click('[data-date="2026-12-25"]');
    expect(changed).toHaveBeenCalledOnceWith({ start: LocalDate.of(2026, 12, 25), end: LocalDate.of(2026, 12, 25) });
  });

  it('wraps keyboard navigation in both the day and month grids and never opens years', async () => {
    const { fixture, click } = await setup();
    const key = (selector: string, value: string) => {
      fixture.nativeElement
        .querySelector(selector)
        .dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true }));
      fixture.detectChanges();
    };
    key('[data-date="2026-12-31"]', 'ArrowRight');
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-01-01');
    key('[data-date="2026-01-01"]', 'ArrowLeft');
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-12-31');
    key('[data-date="2026-12-31"]', 'PageDown');
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-01-31');
    click('.title-button');
    expect(fixture.nativeElement.querySelectorAll('[data-period]').length).toBe(12);
    expect(fixture.nativeElement.querySelectorAll('.title-button').length).toBe(1);
    expect(fixture.nativeElement.querySelector('.title-button').getAttribute('aria-pressed')).toBe('true');
    expect(fixture.nativeElement.querySelector('.calendar-title').textContent).not.toContain('2026');
    expect(fixture.nativeElement.querySelector('.navigation-slot button')).toBeNull();
    key('[data-period="1"]', 'ArrowLeft');
    expect(document.activeElement?.getAttribute('data-period')).toBe('12');
    key('[data-period="12"]', 'PageDown');
    click('[data-period="12"]');
    expect(fixture.nativeElement.querySelector('[data-date="2026-12-01"]')).not.toBeNull();
    fixture.componentRef.setInput('startView', 'year');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('[data-period]').length).toBe(12);
  });

  it('keeps leap-day rules in the supplied filter and does not invent a selection in non-leap years', async () => {
    const { fixture, click } = await setup(2028);
    fixture.componentRef.setInput('anchorMonth', LocalDate.of(2000, 2, 1));
    fixture.componentRef.setInput(
      'dateFilter',
      (date: LocalDate) => date.monthValue() !== 2 || date.dayOfMonth() !== 29,
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-date="2028-02-29"]').getAttribute('aria-disabled')).toBe('true');
    click('[data-date="2028-02-29"]');
    expect(fixture.componentInstance.selected()!.start.monthValue()).toBe(12);
  });

  it('does not silently turn February 29 from the API into February 28', async () => {
    const { fixture } = await setup();
    fixture.componentRef.setInput('anchorMonth', LocalDate.of(2000, 2, 1));
    fixture.componentRef.setInput('selected', { start: LocalDate.of(2000, 2, 29), end: LocalDate.of(2000, 2, 29) });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-date="2026-02-29"]')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('button.selected').length).toBe(0);
  });
});
