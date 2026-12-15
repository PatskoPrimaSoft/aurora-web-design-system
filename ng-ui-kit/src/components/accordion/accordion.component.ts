import {
  booleanAttribute, ChangeDetectionStrategy, Component, contentChildren, effect, input,
} from '@angular/core';
import { DsExpansionPanelComponent } from './expansion-panel.component';

/** Координирует только непосредственные панели. Вложенные группы независимы. */
@Component({
  selector: 'ds-accordion',
  template: '<ng-content />',
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: var(--ds-gap-sm);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsAccordionComponent {
  readonly multiple = input(false, { transform: booleanAttribute });
  private readonly panels = contentChildren(DsExpansionPanelComponent);

  constructor() {
    // Новая открытая панель имеет приоритет, в том числе при изменении из приложения.
    // При одновременном открытии нескольких оставляем первую в порядке разметки.
    let previous: DsExpansionPanelComponent | undefined;
    effect(() => {
      if (this.multiple()) {
        previous = undefined;
        return;
      }
      const open = this.panels().filter(panel => panel.expanded());
      previous = open.find(panel => panel !== previous) ?? open[0];
      for (const panel of open) {
        if (panel !== previous) panel.setExpanded(false);
      }
    });
  }

  openAll(): void {
    if (this.multiple()) this.setAll(true);
  }

  closeAll(): void {
    this.setAll(false);
  }

  private setAll(expanded: boolean): void {
    for (const panel of this.panels()) {
      if (!panel.disabled()) panel.setExpanded(expanded);
    }
  }
}
