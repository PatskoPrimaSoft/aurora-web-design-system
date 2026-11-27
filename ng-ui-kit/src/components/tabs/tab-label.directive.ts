import { Directive, inject, input, TemplateRef } from '@angular/core';

export interface DsTabItem {
  readonly id: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface DsTabLabelContext<T extends DsTabItem> {
  $implicit: T;
  active: boolean;
}

@Directive({ selector: 'ng-template[dsTabLabel]' })
export class DsTabLabelDirective<T extends DsTabItem = DsTabItem> {
  /** Passing the items here also lets strictTemplates infer application-specific fields. */
  readonly dsTabLabel = input<readonly T[] | ''>('');
  readonly template = inject<TemplateRef<DsTabLabelContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T extends DsTabItem>(
    _directive: DsTabLabelDirective<T>,
    _context: unknown,
  ): _context is DsTabLabelContext<T> {
    return true;
  }
}
