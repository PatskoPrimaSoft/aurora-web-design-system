# Локализация

## Смена языка в примере

В разделе «Angular UI kit → Локализация» (`/angular/localization`) переключите язык
и перейдите клавишей Tab к крестику Banner. UI kit меняет его подсказку и доступное
имя. Текст самого сообщения, данные и названия действий передаёт приложение.

## Настройка приложения

Без провайдера применяется `LOCALE_ID` Angular (обычно `en-US`).
Для `ru` и региональных вариантов `ru-*` встроенные строки русские, в остальных
случаях английские. Укажите `locale`, чтобы выбрать язык UI kit независимо от
`LOCALE_ID`. Добавьте `translations`, чтобы перевести только нужные фразы.

```ts
import { type ApplicationConfig } from '@angular/core';
import { provideDsLocale } from '@primasoftllc/design-system/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideDsLocale({
      locale: 'ru-RU',
      translations: {
        banner: { close: 'Скрыть сообщение' },
        chipList: { remove: 'Убрать «{{label}}»' },
      },
    }),
  ],
};
```

## Служебные подписи

Полный словарь описывает `DsTranslations`, частичный — `DsTranslationOverrides`.
Явная подпись компонента имеет приоритет над переводом приложения, затем
используется встроенная строка. Пустые подписи и строки из пробелов пропускаются.

- `banner.close` задаёт имя и подсказку кнопки закрытия Banner. Переопределяется через `closeLabel`.
- `toast.close` задаёт имя кнопки закрытия Toast. Его можно заменить через `provideDsToast({ closeLabel })`.
- `chipList.remove` задаёт шаблон имени кнопки удаления. Сохраните `{{label}}` для названия элемента, иначе сработает встроенный шаблон. В `removeLabel` элемента передавайте готовую фразу.
- `stepper.completed` описывает завершённый шаг. Его можно заменить через `completedLabel`.
- `tree.label` задаёт доступное имя дерева, если приложение не передало `aria-label`.
  Подписи `tree.expand` и `tree.collapse` дополняются названием ветки.
- `button.loading` задаёт подпись внутреннего индикатора Button и FAB.
- В группе `filePicker` ключи `dropFile` и `dropFiles` задают приглашение для одного
  и нескольких файлов, `choose` — действие выбора на устройстве, `release` — подпись
  во время перетаскивания. Подсказку, текст кнопки и ошибки задаёт приложение.
- В группе `timepicker` ключи `hours`, `minutes`, `seconds` задают названия полей
  и колонок. `selectTime` задаёт имя кнопки часов и панели. При смене языка
  сохраняется 24-часовой формат.
- В группе `datepicker` подписи стрелок меняются в зависимости от экрана.
  Пары previousMonth/nextMonth, previousYear/nextYear и previousYears/nextYears отвечают
  за переход на месяц, год и страницу из 12 лет соответственно.

## Переключение без перезагрузки

Поля `DsLocaleConfig` принимают значения или сигналы. При смене языка замените
свои переводы вместе с локалью или передайте пустой объект для возврата к встроенным
строкам. Язык страницы, её атрибут `lang` и форматирование данных контролирует приложение.

```ts
import { type ApplicationConfig, signal } from '@angular/core';
import { type DsTranslationOverrides, provideDsLocale } from '@primasoftllc/design-system/angular';

export const language = signal('ru-RU');
export const translations = signal<DsTranslationOverrides>({});

export const appConfig: ApplicationConfig = {
  providers: [provideDsLocale({ locale: language, translations })],
};

export function switchToEnglish() {
  language.set('en-US');
  translations.set({ banner: { close: 'Dismiss message' } });
}
```

## Названия в календаре

Месяцы и дни недели форматирует `Intl.DateTimeFormat` по текущей локали.
В `provideDsLocale` можно передать поле `calendar` типа `DsCalendarLabels` или сигнал.
`months` содержит названия месяцев с января, `weekdays` — короткие подписи
с понедельника, `weekdayLabels` — полные названия для экранного диктора.
Для пропущенных или пустых строк используются названия из Intl.
