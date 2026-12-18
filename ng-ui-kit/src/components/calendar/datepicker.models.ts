import type { LocalDate } from '@js-joda/core';

/** Готовый выбор: start не позже end, границы включены. В одиночном режиме обе даты равны. */
export interface DsDatepickerValue {
  readonly start: LocalDate;
  readonly end: LocalDate;
}

/** Положение опорного месяца в паре: слева или справа. */
export type DsAnchorMonthPosition = 'left' | 'right';

/** Контекст нижнего содержимого; в double обе стороны сохраняются при одном мобильном месяце. */
export interface DsDatepickerMonthContext {
  readonly $implicit: DsAnchorMonthPosition;
  readonly month: LocalDate;
}

/** Число месяцев на широком экране; на мобильном оба режима показывают один месяц. */
export type DsDatepickerViewMode = 'single' | 'double';

/** Компактные кнопки дня или сетка на всю ширину страницы. */
export type DsDatepickerLayout = 'compact' | 'page';

/** Способ завершения выбора: дата одним кликом или диапазон двумя. */
export type DsDatepickerSelectionMode = 'single' | 'range';

/** Чистая функция: true разрешает дату как одиночный выбор или границу диапазона. */
export type DsDatepickerDateFilter = (date: LocalDate) => boolean;

/** Начальная сетка single/double; навигация не изменяет выбранную дату. */
export type DsDatepickerStartView = 'day' | 'month' | 'year';

/** Ежегодная дата использует текущий год сетки; поддерживается одиночный выбор на одном месяце. */
export type DsDatepickerDateMode = 'date' | 'annual';

/** Дополнительное содержимое дня: только представление, без интерактивных элементов. */
export interface DsDatepickerDayContext {
  readonly $implicit: LocalDate;
  readonly selected: boolean;
  readonly disabled: boolean;
}
