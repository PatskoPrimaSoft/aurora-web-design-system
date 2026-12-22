import { Directive, inject, input, TemplateRef } from '@angular/core';

export type DsTreeKey = string | number;

export interface DsTreeNode {
  readonly id: DsTreeKey;
  readonly label: string;
  readonly disabled?: boolean;
  readonly children?: readonly DsTreeNode[];
}

export interface DsTreeNodeContext<T> {
  $implicit: T;
  level: number;
  expanded: boolean;
  hasChildren: boolean;
}

/** Привязка [dsTreeNode]="nodes" уточняет тип let-node для strictTemplates. */
@Directive({ selector: 'ng-template[dsTreeNode]' })
export class DsTreeNodeDirective<T = DsTreeNode> {
  readonly dsTreeNode = input<readonly T[] | ''>('');
  readonly template = inject(TemplateRef<DsTreeNodeContext<T>>);

  static ngTemplateContextGuard<T>(
    _directive: DsTreeNodeDirective<T>,
    _context: unknown,
  ): _context is DsTreeNodeContext<T> {
    return true;
  }
}
