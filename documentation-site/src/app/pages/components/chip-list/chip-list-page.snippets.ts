import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const chipListSnippets = {
  basic: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import { DsChipListComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-chip-list-basic',
  imports: [DsChipListComponent],
  template: \`
    <ds-chip-list [items]="cities" />
  \`,
})
export class ExampleComponent {
  readonly cities = [
    { id: 'msq', label: 'Минск' },
    { id: 'bqt', label: 'Брест' },
    { id: 'vtb', label: 'Витебск' },
    { id: 'mvo', label: 'Могилёв' },
    { id: 'gme', label: 'Гомель' },
  ];
}`,
  },
  removal: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsChipListComponent, DsButtonComponent, type DsChipListItem } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-chip-list-removal',
  imports: [DsChipListComponent, DsButtonComponent],
  template: \`
    <ds-chip-list [(items)]="recipients" removable />
    <p role="status">Получателей: {{ recipients().length }}</p>
    <button dsButton type="button" size="sm" tone="secondary" (click)="recipients.set(initial)">
      Вернуть получателей
    </button>
  \`,
})
export class ExampleComponent {
  readonly initial: readonly DsChipListItem[] = [
    { id: 1, label: 'Диспетчеры' },
    { id: 2, label: 'Служба эксплуатации' },
    { id: 3, label: 'Региональные координаторы' },
  ];
  readonly recipients = signal(this.initial);
}`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsChipListComponent, type DsChipListItem } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-chip-list-usage',
  imports: [DsChipListComponent],
  template: \`
    <ds-chip-list [(items)]="items" removable />
  \`,
})
export class ExampleComponent {
  readonly items = signal<readonly DsChipListItem[]>([{ id: 1, label: 'Диспетчеры' }]);
}`,
  },
} satisfies Record<string, CodeSnippet>;
