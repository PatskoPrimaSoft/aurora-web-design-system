import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const shapeSnippets = {
  vehicle: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsCardComponent,
  DsMenuComponent,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-vehicle-card',
  imports: [DsButtonComponent, DsCardComponent, DsMenuComponent, DsMenuItemDirective, DsMenuTriggerDirective],
  template: \`
    <ds-card>
      <div class="vehicle-heading">
        <h3>МАЗ 5440</h3>
        <button type="button" dsButton tone="secondary" iconRight="expand_more"
          [dsMenuTrigger]="actions">Действия</button>
      </div>
      <p role="status">{{ vehicleDetail() }}</p>
    </ds-card>
    <ds-menu #actions>
      <button type="button" ds-menu-item (click)="vehicleDetail.set('Маршрут: Минск — Брест')">
        Показать маршрут
      </button>
      <button type="button" ds-menu-item (click)="vehicleDetail.set('Водитель: Андрей Иванов')">
        Показать водителя
      </button>
    </ds-menu>
  \`,
  styles: \`
    ds-card { display: grid; gap: var(--ds-gap-md); max-width: 440px; }
    .vehicle-heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: var(--ds-gap-sm);
    }
    h3 { margin: 0; font: var(--ds-type-section); }
    p { margin: 0; }
  \`,
})
export class VehicleCardComponent {
  readonly vehicleDetail = signal('Водитель: Андрей Иванов');
}`,
  },
  panel: {
    language: 'css',
    code: `.panel {
  padding: var(--ds-pad-md);
  background: var(--ds-surface);
  color: var(--ds-fg);
  border: var(--ds-border-width) solid var(--ds-border);
  border-radius: var(--ds-radius-lg);
}`,
  },
} satisfies Record<string, CodeSnippet>;
