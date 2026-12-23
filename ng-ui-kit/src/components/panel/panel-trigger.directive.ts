import { Directive, ElementRef, inject, input, OnChanges, OnDestroy } from '@angular/core';
import { DsPanelComponent } from './panel.component';

/**
 * Триггер панели: превращает кнопку в нативный инвокер всплывающей
 * панели (атрибут popovertarget). Клик по хозяину открывает и закрывает
 * панель без мерцания — браузер сам исключает инвокера из закрытия по клику
 * мимо. Хозяин регистрируется якорем: панель раскрывается рядом с ним.
 */
@Directive({
  selector: '[dsTrigger]',
  host: {
    '[attr.aria-expanded]': 'dsTrigger().isOpenFor(nativeElement)',
    '[attr.aria-controls]': 'dsTrigger().actualId()',
    '[attr.popovertarget]': 'dsTrigger().actualId()',
    '(click)': 'dsTrigger().setInvoker(nativeElement)',
  },
})
export class DsTriggerDirective implements OnChanges, OnDestroy {
  readonly dsTrigger = input.required<DsPanelComponent>();
  protected readonly nativeElement: HTMLElement = inject(ElementRef).nativeElement;
  private unregister?: () => void;

  ngOnChanges(): void {
    this.unregister?.();
    this.unregister = this.dsTrigger().registerAnchor(this.nativeElement);
  }

  ngOnDestroy(): void {
    this.unregister?.();
  }
}
