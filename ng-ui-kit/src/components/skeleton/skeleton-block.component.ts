import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';
import { skeletonLength } from './skeleton-length';

export type DsSkeletonRadius = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'pill' | 'circle';

@Component({
  selector: 'ds-skeleton-block',
  template: '',
  styleUrls: ['./skeleton-block.component.css', './skeleton-motion.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    'data-ds-skeleton': '',
    '[attr.data-animated]': 'animated()',
    '[style.width]': 'width()',
    '[style.height]': 'height()',
    '[style.border-radius]': '"var(--ds-radius-" + radius() + ")"',
  },
})
export class DsSkeletonBlockComponent {
  readonly width = input('100%', { transform: skeletonLength });
  readonly height = input('12px', { transform: skeletonLength });
  readonly radius = input<DsSkeletonRadius>('xs');
  readonly animated = input(true, { transform: booleanAttribute });
}
