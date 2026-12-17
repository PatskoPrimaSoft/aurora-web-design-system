import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { DsLocaleService } from '../../locale/locale.service';
import { DsIconComponent } from '../icon/icon.component';
import { type DsStep, DsStepContentDirective } from './step-content.directive';

export type DsStepperOrientation = 'horizontal' | 'vertical';

/** Показывает ход задачи. Переход подтверждает приложение, изменяя currentStepId. */
@Component({
  selector: 'ds-stepper',
  imports: [DsIconComponent, NgTemplateOutlet],
  templateUrl: './stepper.component.html',
  styleUrl: './stepper.component.css',
  host: { '[attr.aria-label]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsStepperComponent<TId extends string | number = string | number> {
  readonly steps = input.required<readonly DsStep<TId>[]>();
  readonly currentStepId = input.required<TId>();
  readonly orientation = input<DsStepperOrientation>('horizontal');
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly completedLabel = input('');
  readonly stepSelected = output<TId>();

  private readonly translations = inject(DsLocaleService).translations;
  protected readonly resolvedCompletedLabel = computed(
    () => this.completedLabel().trim() || this.translations().stepper.completed,
  );
  protected readonly content = contentChild(DsStepContentDirective, { descendants: false });
  protected readonly vertical = computed(() => this.orientation() === 'vertical');
  protected readonly overflowing = signal(false);
  protected readonly currentIndex = computed(() => {
    const id = this.currentStepId();
    return this.steps().findIndex(step => step.id === id);
  });
  protected readonly items = computed(() => {
    const current = this.currentIndex();
    return this.steps().map((step, index) => ({
      step,
      current: index === current,
      completed: index !== current && (step.completed ?? index < current),
      selectable: step.selectable ?? index <= current,
    }));
  });

  private readonly list = viewChild.required<ElementRef<HTMLOListElement>>('list');
  private readonly headers = viewChildren<ElementRef<HTMLButtonElement>>('header');

  constructor() {
    afterRenderEffect(onCleanup => {
      if (this.vertical()) return;
      const headers = this.headers();
      const active = headers[this.currentIndex()]?.nativeElement;

      const list = this.list().nativeElement;
      const update = () => {
        // Даже если все шаги заблокированы, список можно прокрутить с клавиатуры.
        this.overflowing.set(list.scrollWidth > list.clientWidth);
        if (active) this.reveal(list, active);
      };
      update();
      const observer = new ResizeObserver(update);
      observer.observe(list);
      for (const header of headers) observer.observe(header.nativeElement);
      onCleanup(() => observer.disconnect());
    });
  }

  protected reveal(list: HTMLElement, header: HTMLElement): void {
    // scrollIntoView мог бы сдвинуть страницу и внешнюю форму.
    if (this.vertical() || list.scrollWidth <= list.clientWidth) return;
    const inset = parseFloat(getComputedStyle(list).paddingLeft);
    const viewport = list.getBoundingClientRect();
    const button = header.getBoundingClientRect();
    if (button.left < viewport.left + inset) {
      list.scrollLeft += button.left - viewport.left - inset;
    } else if (button.right > viewport.right - inset) {
      list.scrollLeft += button.right - viewport.right + inset;
    }
  }
}
