import { LocalDate } from '@js-joda/core';
import type { DsCalendarLabels } from '../../locale/locale.service';

// Intl форматирует момент времени. Полночь UTC сохраняет календарный день в любой зоне.
const utc = (day: LocalDate) => day.toEpochDay() * 86_400_000;

export function calendarLocale(locale: string, names?: DsCalendarLabels) {
  let language: string;
  try {
    language = Intl.DateTimeFormat.supportedLocalesOf(locale)[0] ?? 'en';
  } catch {
    language = 'en';
  }
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(language, { ...options, calendar: 'gregory', timeZone: 'UTC' });
  const short = format({ weekday: 'short' });
  const full = format({ weekday: 'long' });
  const monday = LocalDate.of(2024, 1, 1);
  const weekdays = Array.from({ length: 7 }, (_, i) => {
    const day = utc(monday.plusDays(i));
    return {
      short: names?.weekdays?.[i]?.trim() || short.format(day),
      full: names?.weekdayLabels?.[i]?.trim() || full.format(day),
    };
  });

  function labelFormatter(options: Intl.DateTimeFormatOptions) {
    const formatter = format(options);
    return (date: LocalDate) => {
      const month = names?.months?.[date.monthValue() - 1]?.trim();
      if (!month) return formatter.format(utc(date));
      return formatter.formatToParts(utc(date)).map(part => part.type === 'month' ? month : part.value).join('');
    };
  }

  return {
    weekdays,
    month: labelFormatter({ month: 'long', year: 'numeric' }),
    annualMonth: labelFormatter({ month: 'long' }),
    day: labelFormatter({ day: 'numeric', month: 'long', year: 'numeric' }),
    annualDay: labelFormatter({ day: 'numeric', month: 'long' }),
  };
}
