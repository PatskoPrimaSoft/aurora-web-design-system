import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute, ChangeDetectionStrategy, Component, contentChild, effect, ElementRef,
  input, linkedSignal, output, signal, viewChild,
} from '@angular/core';
import { DsIconComponent } from '../icon/icon.component';
import { DsExpansionContentDirective } from './expansion-content.directive';

let nextPanel = 0;

@Component({
  selector: 'ds-expansion-panel',
  imports: [DsIconComponent, NgTemplateOutlet],
  templateUrl: './expansion-panel.component.html',
  styleUrl: './expansion-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsExpansionPanelComponent {
  readonly label = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly expandedInput = input(false, { alias: 'expanded', transform: booleanAttribute });
  readonly expandedChange = output<boolean>();

  // Обновление входа синхронизирует состояние без обратного события.
  private readonly state = linkedSignal(() => this.expandedInput());
  readonly expanded = this.state.asReadonly();
  protected readonly contentId = 'ds-expansion-content-' + nextPanel++;
  protected readonly deferred = contentChild(DsExpansionContentDirective, { descendants: false });
  protected readonly initialized = signal(false);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly body = viewChild<ElementRef<HTMLElement>>('body');

  constructor() {
    effect(() => {
      if (this.expanded()) {
        this.initialized.set(true);
        return;
      }
      // При программном закрытии не оставляем фокус внутри скрытой области.
      const body = this.body()?.nativeElement;
      if (body?.contains(body.ownerDocument.activeElement)) this.trigger().nativeElement.focus();
    });
  }

  /** @internal Изменение из заголовка или группы, включая закрытие соседней панели. */
  setExpanded(value: boolean): void {
    if (this.expanded() === value) return;
    this.state.set(value);
    this.expandedChange.emit(value);
  }
}
