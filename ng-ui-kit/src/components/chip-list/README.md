# Chip list

`DsChipListComponent` показывает список значений с переносом по ширине контейнера.
В режиме удаления у каждого значения есть кнопка с локализованным доступным именем.

```ts
import { Component, signal } from '@angular/core';
import { DsChipListComponent, type DsChipListItem } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-recipients',
  imports: [DsChipListComponent],
  template: '<ds-chip-list [(items)]="recipients" removable />',
})
export class RecipientsComponent {
  readonly recipients = signal<readonly DsChipListItem[]>([
    { id: 1, label: 'Диспетчеры' },
    { id: 2, label: 'Служба эксплуатации' },
  ]);
}
```

| Параметр | Назначение | По умолчанию |
| --- | --- | --- |
| `items` | Массив элементов с уникальным стабильным `id: string \| number` и подписью `label: string` | `[]` |
| `removable` | Разрешает удаление отдельной кнопкой в элементе | `false` |
| `itemsChange` (событие) | Новый массив оставшихся элементов в исходном порядке | — |

Для перевода или уточнения доступного имени кнопки у пункта есть необязательное
поле `removeLabel: string`, например «Убрать Минск из маршрута». При пустом значении
или строке из пробелов кнопка получает имя из шаблона `chipList.remove` с подстановкой названия вместо `{{label}}`.
Для просмотра достаточно `[items]="recipients()"`. При редактировании используйте
`[(items)]` или обработайте `(itemsChange)`. Кнопка реагирует на Enter и пробел.
Если фокус был на кнопке удаления, он переходит к следующей кнопке, а в конце списка —
к предыдущей. После удаления последнего значения фокус остаётся на `ds-chip-list`.
Пустой список освобождает место в раскладке. Добавление и восстановление значений выполняет родитель.

Примеры доступны на `/components/chip-list`. Правила применения и токены оформления
собраны в разделах `/components/chip-list#rules` и `/components/chip-list#tokens`.
