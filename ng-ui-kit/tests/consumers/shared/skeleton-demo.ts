import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  DsSkeletonBlockComponent,
  DsSkeletonTextComponent,
  type DsSkeletonRadius,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'skeleton-demo',
  imports: [DsSkeletonBlockComponent, DsSkeletonTextComponent],
  template: `
    <ds-skeleton-block [width]="40" [height]="40" [radius]="radius" />
    <ds-skeleton-text [rows]="5" width="100%" [animated]="false" />
  `,
  styles: ':host { display: block; max-width: 100%; line-height: 20px; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonDemo {
  readonly radius: DsSkeletonRadius = 'circle';
}
