import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocalDate } from '@js-joda/core';
import {
  AuroraScopeDirective,
  DsButtonComponent,
  DsCardComponent,
  DsSwitchComponent,
  DsFormFieldComponent,
  DsInputDirective,
  DsSuffixDirective,
  DsPanelComponent,
  DsTriggerDirective,
} from '@primasoftllc/design-system/angular';
import {
  DsCalendarComponent,
  DsDatepickerComponent,
  type DsDatepickerValue,
} from '@primasoftllc/design-system/angular/datepicker';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { datepickerSnippets } from './datepicker-page.snippets';

@Component({
  selector: 'aurora-datepicker-page',
  imports: [
    RouterLink,
    ArticleLayoutComponent,
    CodeBlockComponent,
    AuroraScopeDirective,
    DsCardComponent,
    DsButtonComponent,
    DsSwitchComponent,
    DsCalendarComponent,
    DsDatepickerComponent,
    DsFormFieldComponent,
    DsInputDirective,
    DsSuffixDirective,
    DsPanelComponent,
    DsTriggerDirective,
  ],
  templateUrl: './datepicker-page.component.html',
  styleUrl: './datepicker-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatepickerPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = datepickerSnippets;

  protected readonly meeting = signal<DsDatepickerValue | null>(null);

  protected readonly arrivalMonth = LocalDate.of(2027, 1, 1);
  protected readonly trip = signal<DsDatepickerValue | null>({
    start: LocalDate.of(2026, 12, 28),
    end: LocalDate.of(2027, 1, 4),
  });
  protected readonly draft = signal<LocalDate | null>(null);

  protected readonly openingMonth = signal<LocalDate | null>(null);
  protected readonly shipment = signal<DsDatepickerValue | null>(null);
  protected readonly pending = signal<DsDatepickerValue | null>(null);

  protected beginEdit(): void {
    const saved = this.shipment();
    this.pending.set(saved);
    this.openingMonth.set(saved?.start ?? LocalDate.now());
  }

  protected readonly earliest = LocalDate.of(2026, 9, 15);
  protected readonly latest = LocalDate.of(2028, 4, 30);
  protected readonly canBook = (day: LocalDate) =>
    day.monthValue() !== 1 && day.dayOfWeek().value() <= 5;
  protected readonly booking = signal<DsDatepickerValue | null>(null);

  protected readonly pickup = LocalDate.of(2026, 6, 10);
  protected readonly returnBy = this.pickup.withDayOfMonth(30);
  protected readonly rental = signal<DsDatepickerValue | null>(null);

  protected readonly reminder = signal<DsDatepickerValue | null>(null);

  protected readonly scheduleStart = LocalDate.of(2026, 6, 1);
  protected readonly visible = signal<DsDatepickerValue | null>(null);
  protected readonly workday = signal<DsDatepickerValue | null>(null);

  protected flights(day: LocalDate): number {
    const weekday = day.dayOfWeek().value();
    return weekday === 2 ? 3 : weekday === 4 ? 2 : 0;
  }

  protected total(month: LocalDate): number {
    let total = 0;
    for (let i = 1; i <= month.lengthOfMonth(); i++) total += this.flights(month.withDayOfMonth(i));
    return total;
  }

  protected readonly month = signal(LocalDate.now().withDayOfMonth(1));
  protected readonly selected = signal<LocalDate | null>(null);
  protected readonly markToday = signal(true);

  protected readonly periodMonth = signal(LocalDate.of(2026, 6, 1));
  protected readonly range = signal<DsDatepickerValue>({
    start: LocalDate.of(2026, 6, 10),
    end: LocalDate.of(2026, 6, 16),
  });
  protected readonly choosingEnd = signal(false);
  protected readonly weekday = (day: LocalDate) => day.dayOfWeek().value() <= 5;

  protected pick(day: LocalDate): void {
    const start = this.range().start;
    if (!this.choosingEnd()) {
      this.range.set({ start: day, end: day });
    } else {
      this.range.set(day.isBefore(start) ? { start: day, end: start } : { start, end: day });
    }
    this.choosingEnd.update((value) => !value);
  }

  protected readonly samples = [2, 4, 5].map((month) => LocalDate.of(2021, month, 1));
  protected readonly sample = signal(this.samples[0]);
  protected readonly tripDate = signal<LocalDate | null>(null);
  protected readonly fixed = signal(false);

  protected monthName(date: LocalDate): string {
    return this.months.format(date.toEpochDay() * 86_400_000);
  }

  private readonly months = new Intl.DateTimeFormat('ru-RU', { month: 'long', timeZone: 'UTC' });

  private readonly monthYear = new Intl.DateTimeFormat('ru-RU', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  protected title(date: LocalDate): string {
    return this.monthYear.format(date.toEpochDay() * 86_400_000);
  }
}
