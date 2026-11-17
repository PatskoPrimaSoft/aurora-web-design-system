import { DestroyRef, Directive, ElementRef, effect, inject, input } from '@angular/core';
import { DsMenuComponent } from './menu.component';

let nextMenuTriggerId = 0;

/**
 * Триггер меню на нативной кнопке. Меню добавляет атрибуты раскрытия и
 * клавиатуру: доступное имя панели — содержимое кнопки.
 */
@Directive({
  selector: '[dsMenuTrigger]',
  host: {
    '[attr.aria-haspopup]': `'menu'`,
    '[attr.aria-expanded]': `dsMenuTrigger().open()`,
    '[attr.aria-controls]': `dsMenuTrigger().panelId`,
    '(click)': 'onClick($event)',
    '(keydown.arrowdown)': 'onArrow($event, "first")',
    '(keydown.arrowup)': 'onArrow($event, "last")',
  },
})
export class DsMenuTriggerDirective {
  readonly dsMenuTrigger = input.required<DsMenuComponent>();
  private readonly nativeElement: HTMLElement = inject(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private registeredMenu: DsMenuComponent | null = null;

  constructor() {
    // Привязка может смениться на другое меню: точка привязки переезжает вместе
    // с ней, а при удалении кнопки старое меню освобождает ссылку на элемент.
    effect(() => {
      const menu = this.dsMenuTrigger();
      if (!this.nativeElement.id) this.nativeElement.id = 'ds-menu-trigger-' + nextMenuTriggerId++;
      this.registeredMenu?.unregisterTrigger(this.nativeElement);
      menu.registerTrigger(this.nativeElement);
      this.registeredMenu = menu;
    });
    this.destroyRef.onDestroy(() => this.registeredMenu?.unregisterTrigger(this.nativeElement));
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
