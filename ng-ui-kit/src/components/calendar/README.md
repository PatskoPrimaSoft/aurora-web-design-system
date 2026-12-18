# Calendar

`DsCalendarComponent` показывает сетку одного месяца. Дату, диапазон и видимую
шапку задаёт приложение. Календарь можно разместить на странице или в панели.
Для готовой навигации и выбора диапазона используйте [Datepicker](../datepicker/README.md).

Для работы с датами установите `npm install @js-joda/core@^5.7.0`.
Отдельный вход позволяет остальным Angular-компонентам работать без js-joda.

```ts
import { Component, signal } from '@angular/core';
import { LocalDate } from '@js-joda/core';
import { DsCalendarComponent } from '@primasoftllc/design-system/angular/datepicker';

@Component({
  selector: 'app-calendar',
  imports: [DsCalendarComponent],
  template: `<ds-calendar [(selected)]="selected" />`,
})
export class CalendarExample {
  readonly selected = signal<LocalDate | null>(LocalDate.now());
}
```

## Выбор и навигация

- `selected` подсвечивает одну дату. Клик, Enter и Пробел передают `LocalDate`
  в `selectedChange`. Приложение обновляет выбранное значение.
- `range` принимает `DsDatepickerValue` с включительными границами `start` и `end`
  типа `LocalDate`. Последовательность выбора определяет родитель.
  `datePreview` передаёт день при наведении или фокусе, включая недоступные даты.
- `minDate`, `maxDate` и `dateFilter` ограничивают выбор. Функция
  `DsDatepickerDateFilter` возвращает true для доступного дня.
- Без `month` календарь открывает месяц выбранной даты или текущий месяц.
  При внешней навигации передайте `month` и обрабатывайте `monthChange`.
  Событие передаёт первое число при переходе клавиатурой через границу месяца.
- Стрелки перемещают фокус на день или неделю, Home и End — на начало и конец
  недели, Page Up и Page Down — на месяц. В сетке одна точка входа для Tab.
  Навигация остаётся в пределах месяцев, заданных `minDate` и `maxDate`.
  В доступном месяце фокус может попасть на заблокированный день, выбрать его нельзя.
- `navigationDate` хранит дату клавиатурной навигации. `showDate(date)` меняет
  её без захвата фокуса. Вход `focusDate` переводит фокус на указанный день.
  `annualYear` закрепляет год при переходе между декабрём и январём и скрывает
  год в доступных именах. Для этого режима передавайте даты опорного года.

## Отображение

Неделя начинается в понедельник. Дни соседних месяцев пусты. Обычно показываются
4–6 строк, `fixedSixWeeks` дополняет месяц до шести. Сегодняшняя дата обновляется
по местному времени. Вход `today` принимает свою дату, `null` отключает отметку.

В `dayContent` передайте `TemplateRef<DsDatepickerDayContext>`. Контекст содержит
дату (`$implicit`), отметку выбранной даты или границы (`selected`) и признак
недоступности (`disabled`). Содержимое размещается внутри кнопки дня и служит
её описанием. Используйте текст или графику без вложенных ссылок и кнопок.

Названия берутся из `Intl.DateTimeFormat` по локали UI kit.
[Настройки календаря](../../../docs/localization.md) переопределяют названия.
Выбор использует `--ds-brand` и `--ds-on-brand`, период — `--ds-surface-selected`.
Высоту дней задают `--ds-control-h` и `--ds-control-h-lg`.
