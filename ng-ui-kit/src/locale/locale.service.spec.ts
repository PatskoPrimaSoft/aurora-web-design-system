import { LOCALE_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DsLocaleService, provideDsLocale, type DsTranslationOverrides } from './locale.service';

describe('Angular UI kit locale', () => {
  it('uses the Angular locale without configuration', () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'ru-BY' }] });
    const service = TestBed.inject(DsLocaleService);
    expect(service.locale()).toBe('ru-BY');
    expect(service.translations()).toEqual({
      filePicker: {
        dropFile: 'Перетащите файл сюда',
        dropFiles: 'Перетащите файлы сюда',
        choose: 'Выбрать на устройстве',
        release: 'Отпустите для выбора',
      },
      timepicker: { hours: 'Часы', minutes: 'Минуты', seconds: 'Секунды', selectTime: 'Выбрать время' },
      datepicker: {
        previousMonth: 'Предыдущий месяц',
        nextMonth: 'Следующий месяц',
        previousYear: 'Предыдущий год',
        nextYear: 'Следующий год',
        previousYears: 'Предыдущие годы',
        nextYears: 'Следующие годы',
      },
      banner: { close: 'Закрыть сообщение' },
      toast: { close: 'Закрыть уведомление' },
      chipList: { remove: 'Удалить {{label}}' },
      stepper: { completed: 'Шаг завершён' },
      tree: { label: 'Дерево', expand: 'Развернуть', collapse: 'Свернуть' },
      button: { loading: 'Выполнение действия' },
    });
  });

  it('keeps the configured locale and falls back to English for untranslated keys', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: LOCALE_ID, useValue: 'ru' },
        provideDsLocale({ locale: 'de-DE', translations: { banner: { close: 'Schließen' } } }),
      ],
    });
    const service = TestBed.inject(DsLocaleService);
    expect(service.locale()).toBe('de-DE');
    expect(service.translations().banner.close).toBe('Schließen');
    expect(service.translations().toast.close).toBe('Close notification');
    expect(service.translations().button.loading).toBe('Performing action');
  });

  it('recomputes partial translations and ignores empty or incomplete accessible names', () => {
    const locale = signal('ru');
    const translations = signal<DsTranslationOverrides>({
      banner: { close: '  ' }, chipList: { remove: 'Убрать' }, toast: { close: 'Скрыть' },
    });
    TestBed.configureTestingModule({ providers: [provideDsLocale({ locale, translations })] });
    const service = TestBed.inject(DsLocaleService);
    expect(service.translations().banner.close).toBe('Закрыть сообщение');
    expect(service.translations().chipList.remove).toBe('Удалить {{label}}');
    expect(service.translations().toast.close).toBe('Скрыть');
    locale.set('en-GB');
    expect(service.translations().banner.close).toBe('Close message');
    expect(service.translations().toast.close).toBe('Скрыть');
    translations.set({ stepper: { completed: 'Done' }, button: { loading: 'Working' } });
    expect(service.translations().toast.close).toBe('Close notification');
    expect(service.translations().stepper.completed).toBe('Done');
    expect(service.translations().button.loading).toBe('Working');
  });
});
