import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LocalDate } from '@js-joda/core';
import { DsDatepickerComponent } from './datepicker.component';
import { DsDatepickerValue } from '../calendar/datepicker.models';

@Component({
  imports: [DsDatepickerComponent],
  template: `
    <ds-datepicker
      viewMode="double"
      [mobileLayout]="mobile"
      [anchorMonth]="anchor"
      [dayContent]="content"
      [monthFooter]="footer"
      [minDate]="minimum"
      (visibleRangeChange)="ranges.push($event)"
    />
    <ng-template #footer let-side let-month="month">
      <span class="footer">{{ side }} {{ month.toString() }}</span>
    </ng-template>
    <ng-template #content let-date let-selected="selected" let-disabled="disabled">
      <span class="extra" [attr.data-selected]="selected" [attr.data-disabled]="disabled">
        {{ labels[date.toString()] ?? '' }}
      </span>
    </ng-template>
  `,
})
class Host {
  mobile = false;
  anchor = LocalDate.of(2026, 12, 1);
  minimum = LocalDate.of(2026, 12, 3);
  labels: Record<string, string> = { '2026-12-05': '12', '2027-01-07': 'Заявок: 3' };
  ranges: DsDatepickerValue[] = [];
}

describe('Datepicker day content and visible range', () => {
  it('keeps both footer slots with the visible month when the pair collapses', () => {
    const fixture = TestBed.createComponent(Host);
    const root: HTMLElement = fixture.nativeElement;
    const footers = () => Array.from(root.querySelectorAll('.footer'), el => el.textContent?.trim());
    fixture.detectChanges();
    expect(footers()).toEqual(['left 2026-12-01', 'right 2027-01-01']);
    fixture.componentInstance.mobile = true;
    fixture.detectChanges();
    expect(footers()).toEqual(['left 2026-12-01', 'right 2026-12-01']);
  });

  it('reserves six weeks only when requested and lets compact mobile hide the padding', () => {
    const fixture = TestBed.createComponent(DsDatepickerComponent);
    const root: HTMLElement = fixture.nativeElement;
    const rows = () => root.querySelectorAll('tbody tr').length;
    fixture.componentRef.setInput('anchorMonth', LocalDate.of(2021, 2, 1));
    fixture.componentRef.setInput('mobileLayout', false);
    fixture.detectChanges();
    expect(rows()).toBe(4);
    fixture.componentRef.setInput('fixedSixWeeks', '');
    fixture.detectChanges();
    expect(rows()).toBe(6);
    expect(root.querySelectorAll('tbody button').length).toBe(28);
    fixture.componentRef.setInput('mobileLayout', true);
    fixture.detectChanges();
    expect(rows()).toBe(6);
    fixture.componentRef.setInput('compactOnSmallScreens', true);
    fixture.detectChanges();
    expect(rows()).toBe(4);
    expect(root.querySelector('.stable-size')).toBeNull();
  });

  it('renders parent content under the correct dates and reports full visible months only on navigation', async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const picker = fixture.debugElement.query(By.directive(DsDatepickerComponent))
      .componentInstance as DsDatepickerComponent;
    const button = (date: string): HTMLButtonElement => fixture.nativeElement.querySelector(`[data-date="${date}"]`);
    expect(host.ranges.map((range) => `${range.start}/${range.end}`)).toEqual(['2026-12-01/2027-01-31']);
    expect(button('2026-12-05').textContent).toContain('12');
    expect(button('2027-01-07').textContent).toContain('Заявок: 3');
    expect(button('2026-12-02').querySelector('.extra')!.getAttribute('data-disabled')).toBe('true');
    button('2026-12-02').click();
    expect(picker.selected()).toBeNull();
    button('2026-12-05').click();
    fixture.detectChanges();
    expect(button('2026-12-05').querySelector('.extra')!.getAttribute('data-selected')).toBe('true');
    expect(host.ranges.length).toBe(1);
    host.labels = { ...host.labels, '2026-12-05': '42' };
    fixture.detectChanges();
    expect(button('2026-12-05').textContent).toContain('42');
    expect(host.ranges.length).toBe(1);
    host.anchor = LocalDate.of(2027, 1, 1);
    fixture.detectChanges();
    expect(host.ranges.map((range) => `${range.start}/${range.end}`)).toEqual([
      '2026-12-01/2027-01-31',
      '2027-01-01/2027-02-28',
    ]);
    expect(picker.selected()!.start.toString()).toBe('2026-12-05');
  });
});
