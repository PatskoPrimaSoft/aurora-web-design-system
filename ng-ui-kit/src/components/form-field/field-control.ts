import { Signal } from '@angular/core';

/**
 * Контракт контрола внутри ds-form-field: оболочка находит контрол запросом
 * по этому классу, связывает подпись с controlId, отражает состояния и
 * сообщает про сообщения и подпись. dsInput реализует контракт на нативном
 * input/textarea; ds-select — на составном виджете.
 */
export abstract class DsFieldControl {
  /** ID контрола для связки label[for] и aria. */
  abstract readonly controlId: Signal<string>;
  /** Нативная блокировка или отключение формой; для вида оболочки. */
  abstract readonly disabled: Signal<boolean>;
  /** Для звёздочки обязательности у подписи. */
  abstract readonly required: Signal<boolean>;
  abstract readonly readOnly: Signal<boolean>;
  /** Многострочность влияет на высоту оболочки. */
  abstract readonly multiline: boolean;
  /** @internal Вызывается только содержащим полем. */
  abstract connect(descriptionId: string | null, invalid: boolean, labelId: string | null): void;
  /** @internal Вызывается только содержащим полем. */
  abstract focus(): void;
}
