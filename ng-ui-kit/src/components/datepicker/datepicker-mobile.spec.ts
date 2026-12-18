import { provideDsLocale } from '../../locale/locale.service';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocalDate } from '@js-joda/core';
import { DsDatepickerComponent } from './datepicker.component';

describe('DsDatepicker mobile navigation', () => {
  let fixture: ComponentFixture<DsDatepickerComponent>;
  let media: MediaQueryList;
  let mobile: boolean;

  beforeEach(async () => {
    mobile = true;
    media = new EventTarget() as MediaQueryList;
    Object.defineProperty(media, 'matches', { get: () => mobile });
    const matchMedia = window.matchMedia.bind(window);
    spyOn(window, 'matchMedia').and.callFake((query) => (query === '(max-width: 600px)' ? media : matchMedia(query)));
    await TestBed.configureTestingModule({
      imports: [DsDatepickerComponent],
      providers: [provideDsLocale({ locale: 'ru' })],
    }).compileComponents();
    fixture = TestBed.createComponent(DsDatepickerComponent);
    fixture.componentRef.setInput('anchorMonth', LocalDate.of(2026, 9, 1));
    fixture.componentRef.setInput('anchorPosition', 'right');
    fixture.componentRef.setInput('viewMode', 'double');
    fixture.componentRef.setInput('selectionMode', 'range');
    fixture.detectChanges();
  });

  function click(selector: string): void {
    fixture.nativeElement.querySelector(selector).click();
    fixture.detectChanges();
  }

  it('shows the anchor alone and completes a range across navigation on the second click', () => {
    expect(fixture.nativeElement.querySelectorAll('ds-calendar').length).toBe(1);
    click('[data-date="2026-09-15"]');
    expect(fixture.componentInstance.selected()).toBeNull();
    click('[aria-label="Следующий месяц"]');
    click('[data-date="2026-10-02"]');
    expect(fixture.componentInstance.selected()).toEqual({
      start: LocalDate.of(2026, 9, 15),
      end: LocalDate.of(2026, 10, 2),
    });
  });

  it('keeps the focused right-hand date and the range draft when the pair collapses', () => {
    mobile = false;
    media.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    const active = '[data-date="2026-10-03"]';
    fixture.nativeElement.querySelector(active).focus();
    click(active);
    mobile = true;
    media.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('ds-calendar').length).toBe(1);
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-10-03');
    click('[data-date="2026-10-07"]');
    expect(fixture.componentInstance.selected()).toEqual({
      start: LocalDate.of(2026, 10, 3),
      end: LocalDate.of(2026, 10, 7),
    });
  });

  it('does not restore an old keyboard focus when another control is active on resize', () => {
    mobile = false;
    media.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const last = root.querySelector<HTMLButtonElement>('[data-date="2026-09-30"]')!;
    last.focus();
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-10-01');
    const previous = root.querySelector<HTMLButtonElement>('[aria-label="Предыдущий месяц"]')!;
    previous.focus();
    mobile = true;
    media.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(document.activeElement).toBe(previous);
    expect(root.querySelector('[data-date="2026-10-01"]')).not.toBeNull();
  });

  it('uses one common period screen and preserves the draft when the viewport changes', () => {
    click('[data-date="2026-09-15"]');
    click('.title-button:first-child');
    expect(fixture.nativeElement.querySelectorAll('.period-grid').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('.calendar-title').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('.title-button').length).toBe(2);
    expect(fixture.nativeElement.querySelector('.title-button').getAttribute('aria-pressed')).toBe('true');
    expect(fixture.nativeElement.querySelectorAll('.period-row').length).toBe(4);
    mobile = false;
    media.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('ds-calendar').length).toBe(2);
    click('[data-period="10"]');
    click('[data-date="2026-10-02"]');
    expect(fixture.componentInstance.selected()!.start).toEqual(LocalDate.of(2026, 9, 15));
  });

  it('moves by three columns on mobile and by four after widening the viewport', () => {
    click('.title-button:first-child');
    const key = (value: number, code: string) => {
      fixture.nativeElement
        .querySelector('[data-period="' + value + '"]')
        .dispatchEvent(new KeyboardEvent('keydown', { key: code, bubbles: true }));
      fixture.detectChanges();
    };
    key(1, 'ArrowDown');
    expect(document.activeElement?.getAttribute('data-period')).toBe('4');
    key(4, 'End');
    expect(document.activeElement?.getAttribute('data-period')).toBe('6');
    mobile = false;
    media.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.period-row').length).toBe(3);
    key(1, 'ArrowDown');
    expect(document.activeElement?.getAttribute('data-period')).toBe('5');
    expect(fixture.componentInstance.selected()).toBeNull();
  });

  it('emits the actual visible month without emitting a selected value', () => {
    const ranges = jasmine.createSpy('ranges');
    const selected = jasmine.createSpy('selected');
    fixture.componentInstance.visibleRangeChange.subscribe(ranges);
    fixture.componentInstance.selected.subscribe(selected);
    click('[aria-label="Следующий месяц"]');
    expect(ranges).toHaveBeenCalledOnceWith({
      start: LocalDate.of(2026, 10, 1),
      end: LocalDate.of(2026, 10, 31),
    });
    expect(selected).not.toHaveBeenCalled();
  });
});
