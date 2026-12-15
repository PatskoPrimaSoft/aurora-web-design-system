# Accordion и Expansion panel

Одна `ds-expansion-panel` работает самостоятельно. Обёртка `ds-accordion` координирует
непосредственные дочерние панели и задаёт промежуток между ними. Примеры на сайте
открываются через «Компоненты → Панели и попапы → Accordion» (`/components/accordion`).

```ts
import { Component, signal } from '@angular/core';
import {
  DsAccordionComponent, DsExpansionPanelComponent, DsExpansionContentDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-trip',
  imports: [DsAccordionComponent, DsExpansionPanelComponent, DsExpansionContentDirective],
  template: `
    <ds-accordion>
      <ds-expansion-panel label="Маршрут" [(expanded)]="routeOpen">
        Минск — Гродно
      </ds-expansion-panel>
      <ds-expansion-panel>
        <span dsExpansionHeader>Груз <strong>12 палет</strong></span>
        <ng-template dsExpansionContent>
          <textarea aria-label="Заметка о погрузке"></textarea>
        </ng-template>
      </ds-expansion-panel>
    </ds-accordion>
  `,
})
export class Trip {
  readonly routeOpen = signal(true);
}
```

## Группа

- По умолчанию открыта максимум одна панель. При открытии другой предыдущая
  сворачивается. Можно закрыть и последнюю. Вложенные группы независимы.
- `multiple` разрешает раскрыть несколько панелей. При выключении этого режима
  остаётся открытой первая из раскрытых панелей в порядке разметки.
- `openAll()` открывает доступные панели только в режиме `multiple`.
  `closeAll()` закрывает доступные панели в обоих режимах. Кнопки размещает приложение.

```html
<button type="button" (click)="group.openAll()">Развернуть всё</button>
<button type="button" (click)="group.closeAll()">Свернуть всё</button>
<ds-accordion #group multiple>
  <ds-expansion-panel label="Отправление">08:00</ds-expansion-panel>
  <ds-expansion-panel label="Прибытие">12:30</ds-expansion-panel>
</ds-accordion>
```

## Панель

- Задайте текст `label` или передайте собственную подпись через `dsExpansionHeader`.
  Атрибут помечает проецируемое содержимое, отдельный импорт для него не нужен.
  Внутри кнопки заголовка разрешены текст, иконки и метки. Действия, поля и ссылки
  размещайте в содержимом. Заголовок переключается мышью, клавишами Enter и Пробел.
- `expanded` и `disabled` по умолчанию выключены. `disabled` блокирует кнопку
  раскрытия. Состояние вложенных полей задаёт приложение отдельно.
- `expandedChange` передаёт `boolean` при изменении из заголовка или группы.
  Запись нового значения из приложения не дублирует событие. Используйте
  `[(expanded)]` для синхронизации, в том числе при закрытии соседней панели.
- Обычное содержимое создаётся сразу. Для отложенного создания поместите
  `<ng-template dsExpansionContent>` непосредственно внутрь панели и добавьте
  `DsExpansionContentDirective` в `imports`. Шаблон появится при первом раскрытии.
  Оба варианта сохраняют DOM и состояние при сворачивании. Скрытая область
  недоступна с клавиатуры. Если компонент нужно уничтожать, используйте
  `@if` в приложении и привяжите его к состоянию панели.

Панель использует токены поверхности, рамки и скругления из раздела
«Форма и глубина». Размеры шапки и отступов зависят от плотности.
При уменьшении движения переходы отключаются.
