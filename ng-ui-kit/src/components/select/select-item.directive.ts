import { booleanAttribute, computed, Directive, ElementRef, inject, input, signal } from '@angular/core';

let nextSelectItemId = 0;

/**
 * Свой пункт выбора внутри ds-select: вешается на любой элемент, внутрь
 * кладётся любая разметка. Обязательный label — то, что показывается
 * в закрытом поле и озвучивается; вид строки отвечает пользователь.
 * Поведение (навигация, выбор, отметка) принадлежит списку селекта.
 */
@Directive({
  selector: '[dsSelectItem]',
  host: {
    'data-ds-select-item': '',
    role: 'option',
    '[attr.id]': 'elementId()',
    '[attr.aria-selected]': `checkedMark() ? 'true' : 'false'`,
    '[attr.aria-disabled]': `disabled() ? 'true' : null`,
    '[attr.data-ds-select-active]': `highlighted() ? '' : null`,
    '[attr.data-ds-select-checked]': `checkedMark() ? '' : null`,
    '[attr.data-ds-select-disabled]': `disabled() ? '' : null`,
  },
})
export class DsSelectItemDirective<T = unknown> {
  /** Уникальный идентификатор варианта; становится значением селекта. */
  readonly value = input.required<T>();
  /** Короткая подпись: показывается в закрытом поле селекта. */
  readonly label = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly nativeElement: HTMLElement = inject(ElementRef).nativeElement;
  private readonly generatedId = `ds-select-item-${nextSelectItemId++}`;
  readonly elementId = computed(() => this.generatedId);

  /** @internal Управляется списком селекта. */
  readonly highlighted = signal(false);
  /** @internal Управляется списком селекта. */
  readonly checkedMark = signal(false);
}
