import { Directive, ElementRef, inject, input, OnInit } from '@angular/core';
import { DsPanelComponent } from './panel.component';

let nextTriggerId = 0;

/**
 * Триггер панели: превращает любой элемент в нативный инвокер всплывающей
 * панели (атрибут popovertarget). Клик по хозяину открывает и закрывает
 * панель без мерцания — браузер сам исключает инвокера из закрытия по клику
 * мимо. Хозяин регистрируется якорем: панель раскрывается рядом с ним.
 */
@Directive({
  selector: '[dsTrigger]',
  host: {
    '[attr.aria-expanded]': `dsTrigger().open()`,
    '[attr.aria-controls]': `dsTrigger().actualId()`,
  },
})
export class DsTriggerDirective implements OnInit {
  readonly dsTrigger = input.required<DsPanelComponent>();
  private readonly nativeElement: HTMLElement = inject(ElementRef).nativeElement;

  ngOnInit(): void {
    if (!this.nativeElement.id) this.nativeElement.id = `ds-panel-trigger-${nextTriggerId++}`;
    const panel = this.dsTrigger();
    panel.registerAnchor(this.nativeElement);
    this.nativeElement.setAttribute('popovertarget', panel.actualId());
  }
}
