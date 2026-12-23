import { Directive, ElementRef, inject, input, OnChanges, OnDestroy } from '@angular/core';
import { DsMenuComponent } from './menu.component';

/**
 * Триггер меню на нативной кнопке. Меню добавляет атрибуты раскрытия и
 * клавиатуру: доступное имя панели — содержимое кнопки.
 */
@Directive({
  selector: '[dsMenuTrigger]',
  host: {
    '[attr.aria-haspopup]': `'menu'`,
    '[attr.aria-expanded]': 'dsMenuTrigger().isOpenFor(nativeElement)',
    '[attr.aria-controls]': `dsMenuTrigger().listId`,
    '(click)': 'onClick($event)',
    '(keydown.arrowdown)': 'onArrow($event, "first")',
    '(keydown.arrowup)': 'onArrow($event, "last")',
  },
})
export class DsMenuTriggerDirective implements OnChanges, OnDestroy {
  readonly dsMenuTrigger = input.required<DsMenuComponent>();
  protected readonly nativeElement: HTMLElement = inject(ElementRef).nativeElement;
  private unregister?: () => void;

  ngOnChanges(): void {
    this.unregister?.();
    if (!this.nativeElement.id) this.nativeElement.id = `ds-menu-trigger-${nextMenuTriggerId++}`;
    this.unregister = this.dsMenuTrigger().registerTrigger(this.nativeElement);
  }

  ngOnDestroy(): void {
    this.unregister?.();
  }

  protected onClick(event: MouseEvent): void {
    // Отмена действия также защищает от submit, если кнопка оказалась в форме.
    event.preventDefault();
    this.dsMenuTrigger().toggle('first', this.nativeElement);
  }

  protected onArrow(event: Event, position: 'first' | 'last'): void {
    event.preventDefault();
    this.dsMenuTrigger().openAt(position, this.nativeElement);
  }
}

let nextMenuTriggerId = 0;
