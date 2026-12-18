import { LocalDate } from '@js-joda/core';
import type { DsDatepickerDateFilter } from './datepicker.models';

export function monthWeeks(first: LocalDate, fixedSixWeeks: boolean): (LocalDate | null)[][] {
  const offset = first.dayOfWeek().value() - 1;
  const length = first.lengthOfMonth();
  const rows = fixedSixWeeks ? 6 : Math.ceil((offset + length) / 7);
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: 7 }, (_, index) => {
      const day = row * 7 + index - offset + 1;
      return day > 0 && day <= length ? first.withDayOfMonth(day) : null;
    }),
  );
}

export function isSelectable(
  day: LocalDate,
  min: LocalDate | null,
  max: LocalDate | null,
  filter: DsDatepickerDateFilter | null,
): boolean {
  return (!min || !day.isBefore(min)) && (!max || !day.isAfter(max)) && (!filter || filter(day));
}

export function navigate(date: LocalDate, key: string): LocalDate | null {
  switch (key) {
    case 'ArrowLeft': return date.minusDays(1);
    case 'ArrowRight': return date.plusDays(1);
    case 'ArrowUp': return date.minusWeeks(1);
    case 'ArrowDown': return date.plusWeeks(1);
    case 'Home': return date.minusDays(date.dayOfWeek().value() - 1);
    case 'End': return date.plusDays(7 - date.dayOfWeek().value());
    case 'PageUp': return date.minusMonths(1);
    case 'PageDown': return date.plusMonths(1);
    default: return null;
  }
}

/** Период доступен, если хотя бы один день проходит все ограничения. */
export function hasSelectableDay(
  start: LocalDate,
  end: LocalDate,
  minDate: LocalDate | null,
  maxDate: LocalDate | null,
  dateFilter: DsDatepickerDateFilter | null,
): boolean {
  const from = minDate && minDate.isAfter(start) ? minDate : start;
  const to = maxDate && maxDate.isBefore(end) ? maxDate : end;
  if (from.isAfter(to)) {
    return false;
  }
  if (!dateFilter) {
    return true;
  }
  // После отсечения границ ищем первый разрешённый день, не проверяя весь период без необходимости.
  for (let day = from; !day.isAfter(to); day = day.plusDays(1)) {
    if (dateFilter(day)) {
      return true;
    }
  }
  return false;
}
