import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { DsLocaleService } from '../../locale/locale.service';
import { DsIconComponent } from '../icon/icon.component';
import { DsSpinnerComponent } from '../spinner/spinner.component';
import { DsTooltipDirective } from '../tooltip/tooltip.directive';
import { TOOLTIP_DEFAULT_TEXT } from '../tooltip/tooltip-surface.component';

export type DsFabTone = 'primary' | 'accent' | 'surface';
export type DsFabSize = 'sm' | 'md' | 'lg';

/** Круглый FAB всегда поясняет иконку, расширенный — только обрезанную подпись. */
function fabTooltipText(): () => string | null {
  const button = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;
  return () => {
    const label = button.querySelector<HTMLElement>('[data-ds-fab-label]');
    if (label && label.scrollWidth <= label.clientWidth) return null;
    return button.getAttribute('aria-label');
  };
}

/** Главное действие области. Размещение задаёт родитель, запросы выполняет приложение. */
@Component({
  selector: 'button[dsFab]',
  imports: [DsIconComponent, DsSpinnerComponent],
  hostDirectives: [{ directive: DsTooltipDirective, inputs: ['dsTooltip', 'dsTooltipPlacement'] }],
  providers: [{ provide: TOOLTIP_DEFAULT_TEXT, useFactory: fabTooltipText }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fab.component.html',
  styleUrl: './fab.component.css',
  host: {
    '[attr.type]': 'type()',
    '[disabled]': 'disabled()',
    '[attr.aria-label]': 'label()',
    '[attr.aria-busy]': 'loading() ? true : ariaBusy()',
    '[attr.aria-disabled]': 'loading() ? true : ariaDisabled()',
    '[attr.aria-describedby]': 'ariaDescribedBy()',
    '[attr.data-ds-tone]': 'tone()',
    '[attr.data-ds-size]': 'size()',
    '[attr.data-ds-loading]': 'loading()',
    '[attr.data-ds-extended]': 'extended()',
    '[attr.data-ds-hover]': '!blocked() && hovered()',
    '[attr.data-ds-pressed]': '!blocked() && pressed()',
    '(pointerenter)': 'enter($event)',
    '(pointerleave)': 'reset()',
    '(pointerdown)': 'down($event)',
    '(pointerup)': 'pressed.set(false)',
    '(pointercancel)': 'reset()',
    '(blur)': 'reset()',
    '(keydown)': 'keyDown($event)',
    '(keyup)': 'pressed.set(false)',
  },
})
export class DsFabComponent {
  readonly label = input.required<string>();
  readonly icon = input('add');
  readonly tone = input<DsFabTone>('primary');
  readonly size = input<DsFabSize>('md');
  readonly extended = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly ariaBusy = input<string | boolean | null>(null, { alias: 'aria-busy' });
  readonly ariaDisabled = input<string | boolean | null>(null, { alias: 'aria-disabled' });
  readonly ariaDescribedBy = input<string | null>(null, { alias: 'aria-describedby' });
  protected readonly translations = inject(DsLocaleService).translations;
  protected readonly hovered = signal(false);
  protected readonly pressed = signal(false);
  protected readonly blocked = computed(() => this.disabled() || this.loading());
  private readonly host = inject(ElementRef<HTMLButtonElement>).nativeElement;

  constructor() {
    // Capture blocks the consumer's Angular click handler and native submission during loading.
    const activate = (event: MouseEvent) => {
      if (this.blocked()) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    this.host.addEventListener('click', activate, true);
    inject(DestroyRef).onDestroy(() => this.host.removeEventListener('click', activate, true));
    effect(() => {
      if (this.blocked()) {
        this.hovered.set(false);
        this.pressed.set(false);
      }
    });
  }

  protected enter(event: PointerEvent): void {
    if (!this.blocked() && event.pointerType === 'mouse') {
      this.hovered.set(true);
    }
  }
  protected down(event: PointerEvent): void {
    if (!this.blocked() && (event.pointerType !== 'mouse' || event.button === 0))
      this.pressed.set(true);
  }
  protected keyDown(event: KeyboardEvent): void {
    if (!this.blocked() && !event.repeat && (event.key === ' ' || event.key === 'Enter')) {
      this.pressed.set(true);
    }
  }
  protected reset(): void {
    this.hovered.set(false);
    this.pressed.set(false);
  }
}
