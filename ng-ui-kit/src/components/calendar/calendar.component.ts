import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect, booleanAttribute, ChangeDetectionStrategy, Component, computed, effect,
  ElementRef, inject, InjectionToken, input, output, signal, type TemplateRef, untracked, viewChildren,
} from '@angular/core';
import { LocalDate } from '@js-joda/core';
import { DsLocaleService } from '../../locale/locale.service';
import { isSelectable, monthWeeks, navigate } from './calendar-dates';
import { calendarLocale } from './calendar-locale';
import { calendarToday } from './calendar-today';
import type { DsDatepickerDayContext, DsDatepickerDateFilter, DsDatepickerValue } from './datepicker.models';

/** В составе Datepicker соседний месяц может уже находиться во второй сетке. */
export const CALENDAR_NAVIGATION = new InjectionToken<{
  focusAdjacentMonth(date: LocalDate, direction: -1 | 1): void;
}>('Aurora calendar navigation');

/** Сетка одного месяца. Выбором и правилами формирования диапазона управляет родитель. */
@Component({
  selector: 'ds-calendar',
  imports: [NgTemplateOutlet],
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsCalendarComponent {
  readonly month = input<LocalDate | null>(null);
  readonly selected = input<LocalDate | null>(null);
  readonly range = input<DsDatepickerValue | null>(null);
  /** Без параметра отмечается местная дата. Явный null отключает отметку. */
  readonly today = input<LocalDate | null>();
  readonly minDate = input<LocalDate | null>(null);
  readonly maxDate = input<LocalDate | null>(null);
  readonly dateFilter = input<DsDatepickerDateFilter | null>(null);
  readonly dayContent = input<TemplateRef<DsDatepickerDayContext> | null>(null);
  readonly fixedSixWeeks = input(false, { transform: booleanAttribute });
  /** Опорный год для повторяющихся дат без отображения года. */
  readonly annualYear = input<number | null>(null);
  readonly focusDate = input<LocalDate | null>(null);
  readonly monthChange = output<LocalDate>();
  readonly selectedChange = output<LocalDate>();
  readonly datePreview = output<LocalDate>();

  private static nextId = 0;
  protected readonly contentId = 'ds-calendar-day-' + DsCalendarComponent.nextId++ + '-';
  private readonly locale = inject(DsLocaleService);
  private readonly navigation = inject(CALENDAR_NAVIGATION, { optional: true, host: true });
  protected readonly labels = computed(() => calendarLocale(this.locale.locale(), this.locale.calendar()));
  protected readonly currentDay = calendarToday(this.today);
  protected readonly active = signal(LocalDate.now(), { equal: (a, b) => a.equals(b) });
  private readonly first = computed(() => this.active().withDayOfMonth(1), { equal: (a, b) => a.equals(b) });
  protected readonly monthLabel = computed(() =>
    this.annualYear() === null ? this.labels().month(this.first()) : this.labels().annualMonth(this.first()),
  );
  private readonly dates = computed(() => monthWeeks(this.first(), this.fixedSixWeeks()));
  protected readonly weeks = computed(() => {
    const range = this.range();
    const label = this.annualYear() === null ? this.labels().day : this.labels().annualDay;
    return this.dates().map(week => week.map(date => {
      if (!date) return null;
      const start = range?.start.equals(date) ?? false;
      const end = range?.end.equals(date) ?? false;
      return {
        date, start, end, label: label(date),
        selected: start || end || !!this.selected()?.equals(date),
        inRange: !!range && !date.isBefore(range.start) && !date.isAfter(range.end),
        disabled: !this.allowed(date),
      };
    }));
  });

  private readonly dayButtons = viewChildren<ElementRef<HTMLButtonElement>>('dayButton');
  private readonly pendingFocus = signal<LocalDate | null>(null);

  constructor() {
    effect(() => {
      const month = this.month();
      const selected = this.selected();
      const active = untracked(this.active);
      if (!month && selected) {
        this.active.set(selected);
      } else if (month && !month.withDayOfMonth(1).equals(active.withDayOfMonth(1))) {
        const first = month.withDayOfMonth(1);
        this.active.set(selected?.withDayOfMonth(1).equals(first) ? selected : first);
      }
    });
    effect(() => {
      const date = this.focusDate();
      if (date) this.moveFocus(date);
    });
    afterRenderEffect(() => {
      const target = this.pendingFocus();
      if (!target) return;
      // При переходе между месяцами запрос может прийти до обновления сетки.
      const button = this.dayButtons().find(item => item.nativeElement.dataset['date'] === target.toString());
      if (button) {
        this.pendingFocus.set(null);
        button.nativeElement.focus();
      }
    });
  }

  get navigationDate(): LocalDate {
    return this.active();
  }

  /** Позволяет внешней шапке сменить месяц без переноса фокуса на день. */
  showDate(date: LocalDate): void {
    this.active.set(date);
  }

  protected select(date: LocalDate): void {
    if (!this.allowed(date)) return;
    this.active.set(date);
    this.selectedChange.emit(date);
  }

  protected onKeydown(event: KeyboardEvent, date: LocalDate): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = navigate(date, event.key);
    if (!target) return;
    event.preventDefault();
    const year = this.annualYear();
    const next = year === null ? target : target.withYear(year);
    const month = next.withDayOfMonth(1);
    if (month.equals(this.first())) {
      this.moveFocus(next);
      return;
    }
    // Внутри месяца фокус может попасть на недоступный день. За границы месяцев не выходим.
    const min = this.minDate();
    const max = this.maxDate();
    if ((min && month.isBefore(min.withDayOfMonth(1))) || (max && month.isAfter(max))) return;
    if (this.navigation) {
      this.navigation.focusAdjacentMonth(next, target.isBefore(date) ? -1 : 1);
      return;
    }
    this.moveFocus(next);
    this.monthChange.emit(month);
  }

  private moveFocus(date: LocalDate): void {
    this.active.set(date);
    this.pendingFocus.set(date);
  }

  private allowed(date: LocalDate): boolean {
    return isSelectable(date, this.minDate(), this.maxDate(), this.dateFilter());
  }
}
