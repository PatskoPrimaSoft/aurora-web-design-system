# Skeleton

Два декоративных компонента резервируют место для данных при первой загрузке.
Приложение выбирает раскладку, показывает состояние загрузки и подставляет результат.
Стили и токены подключаются один раз через `@primasoftllc/design-system/styles.css`.

```ts
import { Component, input } from '@angular/core';
import {
  DsSkeletonBlockComponent,
  DsSkeletonTextComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-driver',
  imports: [DsSkeletonBlockComponent, DsSkeletonTextComponent],
  template: `
    <div [attr.aria-busy]="loading()">
      @if (loading()) {
        <ds-skeleton-block [width]="40" [height]="40" radius="circle" />
        <ds-skeleton-text width="70%" />
      } @else {
        <span>{{ initials() }}</span>
        <span>{{ name() }}</span>
      }
    </div>
    <span role="status">{{ loading() ? 'Загрузка водителя…' : '' }}</span>
  `,
  styles: `
    div { display: grid; grid-template-columns: 40px minmax(0, 1fr);
          gap: var(--ds-gap-md); align-items: center; min-height: 40px; }
  `,
})
export class DriverComponent {
  readonly loading = input(false);
  readonly initials = input('');
  readonly name = input('');
}
```

## Параметры

Оба компонента принимают `width` (по умолчанию `100%`) и `animated` (по умолчанию
`true`). Числа задают пиксели, строки допускают CSS-размеры, например `70%`.
Пульсация обоих компонентов отключается при `[animated]="false"` или системном
`prefers-reduced-motion: reduce`. Фон задаёт `--ds-skeleton-bg`.

- `ds-skeleton-block` рисует одну фигуру. Высота `height` по умолчанию 12 px.
  Тип `DsSkeletonRadius` для `radius` повторяет токены скругления `xs` (по умолчанию),
  `sm`, `md`, `lg`, `xl`, `pill`, `circle`. Для круга задайте равные ширину и высоту.
- `ds-skeleton-text` наследует шрифт и высоту строки. `rows` задаёт базовое число
  строк (по умолчанию одна). Дробное значение округляется вниз, минимальное
  число строк — одна. В многострочном блоке последняя полоса занимает 60% ширины.
  Скругление полос задаёт `--ds-radius-xs`.

### Перенос текста

Компонент оценивает перенос по собственной ширине после применения `width`.
Каждый подходящий порог добавляет одну строку.

| Ширина блока | Базовое число строк |
| --- | --- |
| До 420 px | 5 и больше |
| До 360 px | 3 и больше |
| До 300 px | 2 и больше |
| До 220 px | Только 1 |

Например, при ширине 280 px вместо пяти строк появятся восемь. Высота
приблизительная, поскольку длина будущего текста неизвестна. Для одной полосы
фиксированной высоты используйте `ds-skeleton-block`.

## Применение

Компоненты скрыты от скринридера и не получают фокус. Задайте области данных
`aria-busy` и одно сообщение о загрузке рядом с ней. При повторном запросе
по возможности сохраните прежние данные и фокус. Для операции без известной
структуры используйте [Spinner](../spinner/README.md).

В таблицах [дизайн-система](../../../../design-system/docs/design.md) рекомендует
сохранять структуру строк при загрузке. Примеры доступны на `/components/skeleton`.
