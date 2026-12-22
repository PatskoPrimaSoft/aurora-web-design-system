import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DsTreeComponent, DsTreeNodeDirective } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'tree-demo',
  imports: [DsTreeComponent, DsTreeNodeDirective],
  template: `
    <ds-tree
      aria-label="Каталог"
      [nodes]="nodes"
      [(expandedKeys)]="keys"
      (nodeClick)="opened.set($event.label)"
    >
      <ng-template [dsTreeNode]="nodes" let-node let-level="level">
        {{ node.label }} · {{ level }}
      </ng-template>
    </ds-tree>
    <output>{{ opened() }} · {{ keys().size }}</output>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeDemo {
  readonly nodes = [{ id: 1, label: 'Документы', children: [{ id: 2, label: 'Договор' }] }];
  readonly keys = signal<ReadonlySet<number>>(new Set());
  readonly opened = signal('');
}
