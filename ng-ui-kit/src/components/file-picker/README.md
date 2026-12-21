# File picker

Добавьте `dsFilePicker` на нативную кнопку или [Button](../button/README.md).
Директива задаёт `type="button"` по умолчанию, чтобы Enter в соседнем поле формы
не открывал диалог выбора файлов. Для перетаскивания используйте `ds-file-dropzone`. Вся область
работает как кнопка, включая открытие системного диалога по Enter и пробелу.

```ts
import { Component, signal } from '@angular/core';
import {
  DsFileDropzoneComponent,
  DsFilePickerDirective,
  type DsFileRejection,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-import',
  imports: [DsFilePickerDirective, DsFileDropzoneComponent],
  template: `
    <button type="button" dsFilePicker (filesSelected)="name.set($event[0].name)">
      Выбрать образец
    </button>
    <p>{{ name() }}</p>
    <ds-file-dropzone multiple accept=".csv" maxFiles="3" maxFileSize="1048576"
      (filesSelected)="files.set($event); errors.set([])"
      (filesRejected)="errors.set($event)">
      До трёх файлов CSV по 1 МБ
    </ds-file-dropzone>
    <p role="status">Выбрано {{ files().length }}</p>
    @if (errors().length) {
      <p role="alert">Проверьте количество, формат и размер файлов.</p>
    }
  `,
})
export class ImportExample {
  readonly name = signal('');
  readonly files = signal<readonly File[]>([]);
  readonly errors = signal<readonly DsFileRejection[]>([]);
}
```

## Выбор и проверка

- По умолчанию принимается один файл любого формата. `multiple` разрешает несколько.
  `maxFiles` ограничивает число файлов за один выбор. Для накопительного списка
  передавайте число оставшихся мест. Ноль запрещает добавлять файлы.
- `accept` принимает расширения и MIME-типы через запятую, например `.xlsx,image/*`.
  Сравнение без учёта регистра. Подходит любое совпадение. Если браузер не сообщил
  MIME-тип, проверка по расширению сработает, только когда оно явно указано
  в `accept`. Например, `.png,image/png` допускает PNG без MIME-типа.
- `maxFileSize` задаёт предел в байтах для каждого файла включительно. Задавайте
  оба лимита целыми неотрицательными числами. Без лимитов действуют только
  ограничения `multiple` и `accept`.
- `filesSelected` возвращает `readonly File[]` только полностью принятой группы.
  Повторный выбор того же файла вызывает событие снова. При отмене событий нет.
- `filesRejected` возвращает `readonly DsFileRejection[]`. Сначала проверяется
  количество (`tooMany` с `count` и `limit`). Затем для каждого неподходящего файла
  возвращается первая причина — `invalidType` с `file` и `accept` либо `tooLarge`
  с `file` и `limit`. Подходящие файлы из отклонённой группы отдельно не выдаются.

Кнопка сохраняет свой `disabled`. Для Dropzone задайте `disabled` на компоненте.
Оба варианта учитывают блокировку родительского `fieldset`, включая перетаскивание.
В проекцию передавайте только неинтерактивные подсказки. Оформление зоны наследует
цвета, плотность и фокус Aurora, подписи — [локализацию](../../../docs/localization.md).

Приложение сохраняет выбор, показывает ошибки, проверяет содержимое файлов и
управляет отправкой. Чтобы записать значение в Angular Forms, вызовите
`control.setValue(...)` в обработчике события. Собственного CVA нет.
