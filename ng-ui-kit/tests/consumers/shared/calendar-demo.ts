import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LocalDate } from '@js-joda/core';
import {
  DsCalendarComponent,
  DsDatepickerComponent,
  type DsDatepickerValue,
} from '@primasoftllc/design-system/angular/datepicker';

@Component({
  selector: 'calendar-demo',
  imports: [DsCalendarComponent, DsDatepickerComponent],
  template: `
    <ds-calendar [(selected)]="selected" [today]="null" />
    <ds-datepicker selectionMode="range" [anchorMonth]="anchor" [(selected)]="range" fixedSixWeeks />
    @if (range(); as value) {
      <output>{{ value.start.toString() }} — {{ value.end.toString() }}</output>
    }
  `,
  styles: ':host { display: block; max-width: 280px; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarDemo {
  readonly selected = signal(LocalDate.of(2024, 2, 29));
  readonly anchor = LocalDate.of(2021, 2, 1);
  readonly range = signal<DsDatepickerValue | null>(null);
}
