import { booleanAttribute, DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';

/**
 * Пункт меню на нативной кнопке (селектор ограничен по тегу: фокус, Enter
 * и disabled уже встроены в браузер). Нативный id кнопки — идентификатор
 * действия для события itemActivated. Привязанный [checked] переводит пункт
 * в menuitemradio: состояние выбора хранит приложение, меню показывает отметку.
 */
@Directive({
  selector: 'button[ds-menu-item]',
  host: {
    type: 'button',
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
  /** @internal */
  readonly nativeElement: HTMLButtonElement = inject(ElementRef).nativeElement;

  constructor() {
    // aria-disabled сам по себе не блокирует (click) приложения на кнопке.
    const guard = (event: MouseEvent) => {
      if (!this.disabled) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    this.nativeElement.addEventListener('click', guard, true);
    inject(DestroyRef).onDestroy(() => this.nativeElement.removeEventListener('click', guard, true));
  }

  /** @internal Видимый текст пункта для поиска по первым буквам. */
  get label(): string {
    return (this.nativeElement.textContent ?? '').replace(/\s+/g, ' ').trim();
  }

  /** @internal Нативная блокировка кнопки или aria-disabled. */
  get disabled(): boolean {
    return this.nativeElement.matches(':disabled, [aria-disabled="true"]');
  }

  /** @internal Идентификатор действия берётся из id кнопки. */
  get itemId(): string {
    return this.nativeElement.id;
  }
}
