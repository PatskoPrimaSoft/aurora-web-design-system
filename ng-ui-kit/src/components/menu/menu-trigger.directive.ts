import { Directive, ElementRef, inject, input, OnInit } from '@angular/core';
import { DsMenuComponent } from './menu.component';

/**
 * Триггер меню на нативной кнопке. Меню добавляет атрибуты раскрытия и
 * клавиатуру: доступное имя панели — содержимое кнопки.
 */
@Directive({
  selector: '[dsMenuTrigger]',
  host: {
    '[attr.aria-haspopup]': `'menu'`,
    '[attr.aria-expanded]': `dsMenuTrigger().open()`,
    '[attr.aria-controls]': `dsMenuTrigger().listId`,
    '(click)': 'onClick($event)',
    '(keydown.arrowdown)': 'onArrow($event, "first")',
    '(keydown.arrowup)': 'onArrow($event, "last")',
  },
})
export class DsMenuTriggerDirective implements OnInit {
  readonly dsMenuTrigger = input.required<DsMenuComponent>();
  private readonly nativeElement: HTMLElement = inject(ElementRef).nativeElement;

  ngOnInit(): void {
    if (!this.nativeElement.id) this.nativeElement.id = `ds-menu-trigger-${nextMenuTriggerId++}`;
    this.dsMenuTrigger().registerTrigger(this.nativeElement);
  }

  protected onClick(event: MouseEvent): void {
    // Отмена действия также защищает от submit, если кнопка оказалась в форме.
    event.preventDefault();
    this.dsMenuTrigger().toggle('first');
  }

  protected onArrow(event: Event, position: 'first' | 'last'): void {
    event.preventDefault();
    this.dsMenuTrigger().openAt(position);
  }
}

let nextMenuTriggerId = 0;
