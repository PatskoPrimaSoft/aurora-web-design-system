# Stepper

`DsStepperComponent` показывает этапы одной задачи. Порядок задаётся массивом.
Приложение хранит текущий шаг, проверяет данные и решает, когда переходить дальше.

```ts
import { Component, signal } from '@angular/core';
import {
  DsStepContentDirective,
  DsStepperComponent,
  type DsStep,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-import',
  imports: [DsStepperComponent, DsStepContentDirective],
  template: `
    <ds-stepper aria-label="Импорт" [steps]="steps" [currentStepId]="current()"
      (stepSelected)="current.set($event)" orientation="vertical">
      <ng-template dsStepContent let-step>
        @if (step.id === 'file') {
          <button type="button" (click)="current.set('check')">Проверить файл</button>
        } @else {
          Проверьте столбцы перед импортом.
        }
      </ng-template>
    </ds-stepper>
  `,
})
export class ImportExample {
  readonly steps: readonly DsStep<string>[] = [
    { id: 'file', label: 'Файл', subtitle: 'Транспорт.csv' },
    { id: 'check', label: 'Проверка' },
  ];
  readonly current = signal('file');
}
```

## Шапка и переходы

- Для отдельной шапки импортируйте только `DsStepperComponent` и используйте
  `<ds-stepper [steps]="steps" [currentStepId]="current()" (stepSelected)="current.set($event)" />`.
- Обязательные параметры — `steps` и `currentStepId`. У каждого `DsStep<TId>`
  есть уникальный стабильный `id` (строка или число), `label` и необязательный `subtitle`.
  Номер на экране определяется позицией в массиве. Если текущего id нет в списке,
  активный шаг и его содержимое отсутствуют. Компонент не выбирает замену.
- `completed` переопределяет отметку о завершении. По умолчанию галочка есть у всех
  предыдущих шагов. Текущий шаг всегда показывает свой номер.
- `selectable` разрешает или запрещает нажатие независимо от галочки. По умолчанию доступны
  предыдущие шаги и текущий. Для просмотра без переходов укажите всем `selectable: false`.
- `stepSelected` передаёт id при нажатии на доступный шаг, включая текущий.
  Чтобы отменить переход, оставьте `currentStepId` прежним. Кнопки «Далее», «Назад»,
  сохранение данных и навигация по маршрутам принадлежат приложению.

## Ориентация и содержимое

По умолчанию `orientation="horizontal"`. Длинная шапка прокручивается по горизонтали.
Если шаги не помещаются, переведите фокус на список клавишей Tab и прокручивайте его
стрелками. Это работает и при запрете переходов.
Шаблон `ng-template dsStepContent let-step` выводится под всей шапкой. При
`orientation="vertical"` он появляется сразу под текущим заголовком между шагами.
Без шаблона место под содержимое не резервируется.

В `let-step` передаётся сам шаг. При смене id или ориентации содержимое создаётся заново.
Храните данные и контролы формы в родителе, если они нужны при возврате. Для постоянной
области с собственным жизненным циклом выводите её рядом с шапкой.

## Доступность

Укажите название задачи через `aria-label`. Текущая кнопка отмечена
`aria-current="step"`. Для завершённых шагов можно перевести описание через
`completedLabel` (по умолчанию из словаря `stepper.completed`). Tab проходит по доступным кнопкам,
Enter и Пробел запрашивают переход. При смене шага шапка не забирает фокус.
Если кнопка внутри шаблона исчезает, приложение может перевести фокус в новое поле.

Текущий номер использует `--ds-brand`, завершённый шаг и линия после него —
`--ds-success-solid` и `--ds-success-line`. Размеры зависят от плотности.
В диалогах ограничьтесь двумя–тремя шагами, как описано в
[правилах дизайн-системы](../../../../design-system/docs/design.md).
