# Datepicker

`DsDatepickerComponent` управляет выбором даты или периода и переходами между
днями, месяцами и годами. Если нужна только сетка месяца со своей шапкой,
используйте [Calendar](../calendar/README.md). Оба компонента доступны через
`@primasoftllc/design-system/angular/datepicker`. Установите
`npm install @js-joda/core@^5.7.0` в приложении, где они используются.

```ts
import { Component, signal } from '@angular/core';
import { LocalDate } from '@js-joda/core';
import { DsDatepickerComponent, type DsDatepickerValue } from '@primasoftllc/design-system/angular/datepicker';

@Component({
  selector: 'app-trip',
  imports: [DsDatepickerComponent],
  template: `
    <ds-datepicker [(selected)]="trip" selectionMode="range" viewMode="double"
      [anchorMonth]="month" fixedSixWeeks />
  `,
})
export class Trip {
  readonly month = LocalDate.now();
  readonly trip = signal<DsDatepickerValue | null>(null);
}
```

## Выбор

- По умолчанию виден один месяц и выбирается один день. `viewMode="double"`
  показывает два месяца, а `selectionMode="range"` включает выбор периода.
  Эти параметры независимы.
- `selected` и `selectedChange` используют `DsDatepickerValue | null`. У даты
  `start` и `end` совпадают, у диапазона обе границы включены и упорядочены.
  Все даты имеют тип `LocalDate`. Сбросьте модель в `null`, чтобы снять выбор.
- При выборе диапазона двумя кликами первый вызывает `selectionStarted`.
  Подсветка при наведении или фокусе показывает предварительный диапазон.
  Только второй клик изменяет модель. С `fixedStartDate` каждый клик задаёт
  конец без события `selectionStarted`. Начальная дата должна проходить
  ограничения и фильтр.
- `minDate`, `maxDate` и `dateFilter` ограничивают выбор границ. Выходные,
  запрещённые фильтром, могут оказаться внутри периода.
- `today` задаёт дату для отметки сегодняшнего дня во всех видимых месяцах.
  По умолчанию используется текущая локальная дата. Передайте `LocalDate` для
  другой даты или `null`, чтобы скрыть отметку.
- `dateMode="annual"` работает с одним месяцем и одной датой. Год скрыт,
  декабрь и январь зациклены. В модель попадает дата текущего года.
  В невисокосном году 29 февраля из внешней модели остаётся без отметки.

## Отображение

`anchorMonth` задаёт видимый месяц независимо от `selected`. По умолчанию это
текущий месяц. Для открытия на ранее выбранной дате передайте её в `anchorMonth`.
`anchorPosition` задаёт сторону опорного месяца в паре. При ширине окна до 600 px
включительно показывается один месяц. `mobileLayout` позволяет явно выбрать компоновку.
При сужении окна сохраняются активный месяц и первая дата незавершённого диапазона.

`dayContent` получает [тот же контекст, что в Calendar](../calendar/README.md#отображение).
В `monthFooter` передайте `TemplateRef<DsDatepickerMonthContext>`. Через `$implicit`
доступна сторона `left` или `right`, через `month` — первое число месяца.
В двойном режиме на узком экране оба шаблона относятся к одному видимому месяцу.

В месяце 4–6 недель с понедельника. `fixedSixWeeks` добавляет пустые строки.
В компактном одиночном календаре без `dayContent` место под шесть недель
резервируется и при переменном числе строк. `compactOnSmallScreens` убирает
на мобильном экране и резерв, и дополнительные строки. В `layout="page"`
кнопки дней занимают ширину ячеек.

`startView` задаёт начальный экран. Нажмите на месяц или год в шапке для
перехода к выбору периода. Стрелки, Home и End перемещают фокус в сетке,
Page Up и Page Down листают страницы. Enter и Пробел подтверждают выбор.
`showNavigation` управляет видимостью стрелок. `previousDisabled` и
`nextDisabled` блокируют перелистывание на экране дней мышью и клавиатурой.
Между двумя уже видимыми месяцами фокус перемещается без перелистывания.
`visibleRangeChange` передаёт границы полных видимых месяцев при инициализации
и смене периода. По этому событию можно запрашивать данные для `dayContent`.

Служебные подписи задаются через [provideDsLocale](../../../docs/localization.md)
из `@primasoftllc/design-system/angular`. Без настройки используется `LOCALE_ID` Angular.
Привязку к форме и подтверждение значения организует приложение через `selected`
и `selectedChange`. Компонент не реализует `ControlValueAccessor`.
Примеры с полем, панелью и подтверждением выбора доступны на `/components/datepicker`.
Для периода с точностью до времени добавьте два поля [Timepicker](../timepicker/README.md).
В примере `/components/timepicker#range` приложение проверяет порядок границ
и сохраняет даты и время только после нажатия «Применить».
