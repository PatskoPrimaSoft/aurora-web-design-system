import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const panelSnippets = {
  compose: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DsButtonComponent, DsCheckboxComponent, DsPanelComponent, DsTriggerDirective } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-panel-example',
  imports: [DsButtonComponent, DsCheckboxComponent, DsPanelComponent, DsTriggerDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <button dsButton tone="secondary" type="button" [dsTrigger]="filterPanel">
      Фильтр: статус
    </button>
    <ds-panel #filterPanel>
      <div class="panel-form">
        @for (name of filters; track name) {
          <ds-checkbox
            [label]="name"
            [checked]="draft().includes(name)"
            (checkedChange)="toggleDraft(name, $event)"
          ></ds-checkbox>
        }
        <div class="panel-actions">
          <button dsButton tone="ghost" type="button" (click)="filterPanel.close({ returnFocus: true })">
            Отмена
          </button>
          <button dsButton type="button" (click)="apply(); filterPanel.close({ returnFocus: true })">
            Применить
          </button>
        </div>
      </div>
    </ds-panel>
    <p role="status">{{ applied() }}</p>
  \`,
  styles: \`
    .panel-form {
      display: flex;
      flex-direction: column;
      gap: var(--ds-gap-sm);
      min-width: 220px;
    }
    .panel-actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--ds-gap-sm);
      margin-top: var(--ds-gap-sm);
    }
    p {
      margin: var(--ds-gap-md) 0 0;
    }
  \`,
})
export class PanelExampleComponent {
  readonly filters = ['Активные', 'Архивные', 'С ошибками'];
  readonly draft = signal<string[]>([]);
  readonly applied = signal('Фильтр не применялся.');

  toggleDraft(filter: string, checked: boolean): void {
    const next = checked ? [...this.draft(), filter] : this.draft().filter((name) => name !== filter);
    this.draft.set(next);
  }

  apply(): void {
    this.applied.set(
      this.draft().length > 0 ? \`Применено: \${this.draft().join(',')}.\` : 'Фильтры сброшены.',
    );
  }
}
`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import { DsPanelComponent, DsTriggerDirective } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-notes-popup',
  imports: [DsPanelComponent, DsTriggerDirective],
  template: \`
    <button type="button" [dsTrigger]="notes">Заметки</button>
    <ds-panel #notes placement="auto" [maxHeight]="280">
      <textarea rows="4" placeholder="Заметки по объекту"></textarea>
    </ds-panel>
  \`,
})
export class NotesPopupComponent {}
`,
  },
} satisfies Record<string, CodeSnippet>;
