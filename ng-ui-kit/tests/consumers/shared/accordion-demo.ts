import { Component, signal } from '@angular/core';
import {
  DsAccordionComponent, DsExpansionPanelComponent, DsExpansionContentDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'accordion-demo',
  imports: [DsAccordionComponent, DsExpansionPanelComponent, DsExpansionContentDirective],
  template: `
    <ds-accordion>
      <ds-expansion-panel label="Маршрут" [(expanded)]="route">Минск — Брест</ds-expansion-panel>
      <ds-expansion-panel>
        <span dsExpansionHeader>Заметка к рейсу</span>
        <ng-template dsExpansionContent><input aria-label="Заметка к рейсу" /></ng-template>
      </ds-expansion-panel>
    </ds-accordion>
    <output>{{ route() ? 'Маршрут виден' : 'Маршрут скрыт' }}</output>
  `,
})
export class AccordionDemo {
  readonly route = signal(true);
}
