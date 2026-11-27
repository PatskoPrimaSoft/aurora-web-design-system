import { Component, signal } from '@angular/core';
import {
  DsTabLabelDirective, DsTabPanelComponent, DsTabsComponent, type DsTabItem,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'tabs-demo',
  imports: [DsTabsComponent, DsTabLabelDirective, DsTabPanelComponent],
  template: `
    <ds-tabs aria-label="Доставка" [items]="items" [(active)]="active">
      <ng-template [dsTabLabel]="items" let-item>{{ item.label }} {{ item.count }}</ng-template>
      <ds-tab-panel value="planned">Запланированные рейсы</ds-tab-panel>
      <ds-tab-panel value="done">Завершённые рейсы</ds-tab-panel>
    </ds-tabs>
    <output>{{ active() }}</output>
  `,
})
export class TabsDemo {
  readonly items = [
    { id: 'planned', label: 'План', count: 2 },
    { id: 'done', label: 'Архив', count: 3 },
  ] satisfies (DsTabItem & { count: number })[];
  readonly active = signal<string | null>('planned');
}
