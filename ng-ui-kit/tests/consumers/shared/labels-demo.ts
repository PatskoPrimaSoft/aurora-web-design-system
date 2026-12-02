import { Component, signal } from '@angular/core';
import { DsBadgeComponent, DsChipListComponent, type DsChipListItem } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'labels-demo',
  imports: [DsBadgeComponent, DsChipListComponent],
  template: `
    <ds-badge tone="info">Получателей: {{ recipients().length }}</ds-badge>
    <ds-chip-list [(items)]="recipients" removable />
  `,
})
export class LabelsDemo {
  readonly recipients = signal<readonly DsChipListItem[]>([{ id: 1, label: 'Диспетчеры' }]);
}
