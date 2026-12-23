import { Signal } from '@angular/core';

/**
 * Контракт между оболочкой ds-form-field и вложенным dsInput или ds-select.
 */
export abstract class DsFieldControl {
  /** @internal ID контрола для связки label[for] и aria. */
  abstract readonly controlId: Signal<string>;
  /** @internal Нативная блокировка или отключение формой. */
  abstract readonly disabled: Signal<boolean>;
  /** @internal Для звёздочки обязательности у подписи. */
  abstract readonly required: Signal<boolean>;
  /** @internal */
  abstract readonly readOnly: Signal<boolean>;
  /** @internal Многострочность влияет на высоту оболочки. */
  abstract readonly multiline: boolean;
  /** @internal Вызывается только содержащим полем. */
  abstract connect(descriptionId: string | null, invalid: boolean, labelId: string | null): void;
  /** @internal Вызывается только содержащим полем. */
  abstract focus(): void;
}
