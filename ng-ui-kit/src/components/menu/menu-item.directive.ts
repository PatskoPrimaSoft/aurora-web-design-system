import { booleanAttribute, Directive, ElementRef, inject, input } from '@angular/core';

/** Тон пункта: danger выделяет действия с существенными последствиями. */
export type DsMenuItemTone = 'default' | 'danger';

/**
 * Пункт меню на нативной кнопке (селектор ограничен по тегу: фокус, Enter
 * и disabled уже встроены в браузер). Нативный id кнопки — идентификатор
 * действия для события itemActivated. Привязанный [checked] переводит пункт
 * в menuitemradio: состояние выбора хранит приложение, меню показывает отметку.
 */
@Directive({
  selector: 'button[ds-menu-item]',
  host: {
    'data-ds-menu-item': '',
    '[attr.tabindex]': '-1',
    '[attr.role]': `checked() === undefined ? 'menuitem' : 'menuitemradio'`,
    '[attr.aria-checked]': `checked() === undefined ? null : checked()`,
    '[attr.data-ds-menu-checked]': `checked() ? '' : null`,
    '[attr.data-ds-menu-danger]': `danger() ? '' : null`,
  },
})
export class DsMenuItemDirective {
  /** Последний выбор пункта; без привязки пункт остаётся обычным действием. */
  readonly checked = input<boolean | undefined>(undefined);
  readonly danger = input(false, { transform: booleanAttribute });
  readonly nativeElement: HTMLButtonElement = inject(ElementRef).nativeElement;

  /** Видимый текст пункта; по нему работает ввод первых букв. */
  get label(): string {
    return (this.nativeElement.textContent ?? '').replace(/\s+/g, ' ').trim();
  }

  /** Нативная блокировка кнопки или aria-disabled, заданный приложением. */
  get disabled(): boolean {
    return this.nativeElement.disabled || this.nativeElement.getAttribute('aria-disabled') === 'true';
  }

  /** Идентификатор действия: нативный id кнопки. */
  get itemId(): string {
    return this.nativeElement.id;
  }
}
