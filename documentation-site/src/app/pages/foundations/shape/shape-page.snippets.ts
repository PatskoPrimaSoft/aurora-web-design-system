import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const shapeSnippets = {
  vehicle: {
    language: 'html',
    code: `<div class="ready-content">
  <div class="vehicle-heading">
    <h3>МАЗ 5440</h3>
    <button type="button" dsButton tone="secondary" iconRight="expand_more"
      [dsMenuTrigger]="actions">Действия</button>
  </div>
  <p role="status">{{ vehicleDetail() }}</p>
</div>
<ds-menu #actions>
  <button type="button" ds-menu-item (click)="vehicleDetail.set('Маршрут: Минск — Брест')">Показать маршрут</button>
  <button type="button" ds-menu-item (click)="vehicleDetail.set('Водитель: Андрей Иванов')">Показать водителя</button>
</ds-menu>`,
  },
  panel: {
    language: 'css',
    code: `.ready-content {
  display: grid;
  gap: var(--ds-gap-md);
  max-width: 440px;
  padding: var(--ds-pad-md);
  background: var(--ds-surface);
  border: 1px solid var(--ds-border);
  border-radius: var(--ds-radius-lg);
}
.vehicle-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--ds-gap-sm);
}
.vehicle-heading h3 { margin: 0; font: var(--ds-type-section); }
.ready-content p { margin: 0; }
`,
  },
} satisfies Record<string, CodeSnippet>;
