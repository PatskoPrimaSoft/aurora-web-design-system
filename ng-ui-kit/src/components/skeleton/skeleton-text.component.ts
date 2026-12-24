import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
} from '@angular/core';
import { skeletonLength } from './skeleton-length';

@Component({
  selector: 'ds-skeleton-text',
  template: `
    @for (line of lines(); track $index) {
      <span></span>
    }
  `,
  styleUrls: ['./skeleton-text.component.css', './skeleton-motion.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    'data-ds-skeleton': '',
    '[attr.data-animated]': 'animated()',
    '[style.width]': 'width()',
  },
})
export class DsSkeletonTextComponent {
  readonly width = input('100%', { transform: skeletonLength });
  readonly rows = input(1, { transform: numberAttribute });
  readonly animated = input(true, { transform: booleanAttribute });

  protected readonly lines = computed(() => {
    const count = this.rows();
    return Array.from({ length: Number.isFinite(count) ? Math.max(1, Math.floor(count)) : 1 });
  });
}
