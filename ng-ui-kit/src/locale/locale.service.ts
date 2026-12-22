import {
  computed, inject, Injectable, InjectionToken, isSignal, LOCALE_ID, type Provider, type Signal,
} from '@angular/core';
import en from './en.json';
import ru from './ru.json';

/** Служебные подписи UI kit. Текст данных и действий задаёт приложение. */
export interface DsTranslations {
  readonly filePicker: {
    readonly dropFile: string;
    readonly dropFiles: string;
    readonly choose: string;
    readonly release: string;
  };
  readonly timepicker: {
    readonly hours: string;
    readonly minutes: string;
    readonly seconds: string;
    readonly selectTime: string;
  };
  readonly datepicker: {
    readonly previousMonth: string;
    readonly nextMonth: string;
    readonly previousYear: string;
    readonly nextYear: string;
    readonly previousYears: string;
    readonly nextYears: string;
  };
  readonly banner: { readonly close: string };
  readonly toast: { readonly close: string };
  /** В шаблоне remove сохраняйте {{label}} для имени удаляемого значения. */
  readonly chipList: { readonly remove: string };
  readonly stepper: { readonly completed: string };
  readonly tree: { readonly label: string; readonly expand: string; readonly collapse: string };
  readonly button: { readonly loading: string };
}

export type DsTranslationOverrides = {
  readonly [K in keyof DsTranslations]?: Partial<DsTranslations[K]>;
};

/** Названия месяцев с января, дней недели с понедельника. Пропуски заполняет Intl. */
export interface DsCalendarLabels {
  readonly months?: readonly string[];
  readonly weekdays?: readonly string[];
  readonly weekdayLabels?: readonly string[];
}

export interface DsLocaleConfig {
  /** По умолчанию используется LOCALE_ID приложения. */
  readonly locale?: string | Signal<string>;
  readonly translations?: DsTranslationOverrides | Signal<DsTranslationOverrides>;
  readonly calendar?: DsCalendarLabels | Signal<DsCalendarLabels>;
}

const configToken = new InjectionToken<DsLocaleConfig>('Aurora locale configuration');

/** Настройки действуют в том инжекторе, где зарегистрирован провайдер. */
export function provideDsLocale(config: DsLocaleConfig): Provider[] {
  return [{ provide: configToken, useValue: config }, DsLocaleService];
}

function read<T>(value: T | Signal<T>): T {
  return isSignal(value) ? value() : value;
}

@Injectable({ providedIn: 'root' })
export class DsLocaleService {
  private readonly config = inject(configToken, { optional: true });
  private readonly defaultLocale = inject(LOCALE_ID);
  readonly locale = computed(() => read(this.config?.locale)?.trim() || this.defaultLocale);
  readonly calendar = computed(() => read(this.config?.calendar));
  readonly translations = computed<DsTranslations>(() => {
    const base = /^ru(?:-|$)/i.test(this.locale()) ? ru : en;
    const overrides = read(this.config?.translations);
    if (!overrides) return base;

    const remove = overrides.chipList?.remove?.trim();
    return {
      filePicker: {
        dropFile: overrides.filePicker?.dropFile?.trim() || base.filePicker.dropFile,
        dropFiles: overrides.filePicker?.dropFiles?.trim() || base.filePicker.dropFiles,
        choose: overrides.filePicker?.choose?.trim() || base.filePicker.choose,
        release: overrides.filePicker?.release?.trim() || base.filePicker.release,
      },
      timepicker: {
        hours: overrides.timepicker?.hours?.trim() || base.timepicker.hours,
        minutes: overrides.timepicker?.minutes?.trim() || base.timepicker.minutes,
        seconds: overrides.timepicker?.seconds?.trim() || base.timepicker.seconds,
        selectTime: overrides.timepicker?.selectTime?.trim() || base.timepicker.selectTime,
      },
      datepicker: {
        previousMonth: overrides.datepicker?.previousMonth?.trim() || base.datepicker.previousMonth,
        nextMonth: overrides.datepicker?.nextMonth?.trim() || base.datepicker.nextMonth,
        previousYear: overrides.datepicker?.previousYear?.trim() || base.datepicker.previousYear,
        nextYear: overrides.datepicker?.nextYear?.trim() || base.datepicker.nextYear,
        previousYears: overrides.datepicker?.previousYears?.trim() || base.datepicker.previousYears,
        nextYears: overrides.datepicker?.nextYears?.trim() || base.datepicker.nextYears,
      },
      banner: { close: overrides.banner?.close?.trim() || base.banner.close },
      toast: { close: overrides.toast?.close?.trim() || base.toast.close },
      chipList: { remove: remove?.includes('{{label}}') ? remove : base.chipList.remove },
      stepper: { completed: overrides.stepper?.completed?.trim() || base.stepper.completed },
      tree: {
        label: overrides.tree?.label?.trim() || base.tree.label,
        expand: overrides.tree?.expand?.trim() || base.tree.expand,
        collapse: overrides.tree?.collapse?.trim() || base.tree.collapse,
      },
      button: { loading: overrides.button?.loading?.trim() || base.button.loading },
    };
  });
}
