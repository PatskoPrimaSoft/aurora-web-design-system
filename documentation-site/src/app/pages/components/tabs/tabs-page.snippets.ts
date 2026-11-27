import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const tabsSnippets = {
  period: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsTabsComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-period-tabs',
  imports: [DsTabsComponent],
  template: \`
    <ds-tabs aria-label="Период отчёта" variant="segmented" [items]="periods" [(active)]="period" />
    <p role="status">Поездок за период: {{ period() === 'day' ? 12 : 86 }}</p>
  \`,
})
export class PeriodTabs {
  readonly periods = [
    { id: 'day', label: 'День' },
    { id: 'week', label: 'Неделя' },
    { id: 'year', label: 'Год', disabled: true },
  ];
  readonly period = signal<string | null>('week');
}`,
  },
  details: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import { DsTabsComponent, DsTabPanelComponent, DsFormFieldComponent, DsInputDirective } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-details-tabs',
  imports: [DsTabsComponent, DsTabPanelComponent, DsFormFieldComponent, DsInputDirective],
  template: \`
    <ds-tabs aria-label="Карточка объекта" [items]="sections">
      <ds-tab-panel value="details"><p>Объект 104 · Минск · На линии</p></ds-tab-panel>
      <ds-tab-panel value="note">
        <ds-form-field label="Заметка диспетчера" collapseEmptyMessages>
          <input dsInput placeholder="Например, уточнить время прибытия" />
        </ds-form-field>
      </ds-tab-panel>
    </ds-tabs>
  \`,
})
export class DetailsTabs {
  readonly sections = [
    { id: 'details', label: 'Сведения' },
    { id: 'note', label: 'Заметка' },
  ];
}`,
  },
  mail: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsTabsComponent, DsTabLabelDirective, DsTabPanelComponent, DsIconComponent, DsButtonComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-mail-tabs',
  imports: [DsTabsComponent, DsTabLabelDirective, DsTabPanelComponent, DsIconComponent, DsButtonComponent],
  template: \`
    <ds-tabs aria-label="Почтовые папки" [items]="folders">
      <ng-template [dsTabLabel]="folders" let-folder>
        <ds-icon [name]="folder.icon" size="sm" />
        {{ folder.label }}
        @if (unread(folder.messages); as count) {
          <span class="count">{{ count }}<span class="sr-only"> непрочитано</span></span>
        }
      </ng-template>
      @for (folder of folders; track folder.id) {
        <ds-tab-panel [value]="folder.id">
          <ul class="messages">
            @for (message of folder.messages; track message.id) {
              <li>
                <span>{{ message.subject }}</span>
                @let action = read().includes(message.id) ? 'Вернуть в непрочитанные' : 'Отметить прочитанным';
                <button dsButton tone="secondary" size="sm"
                  [attr.aria-label]="action + ': ' + message.subject"
                  (click)="toggleRead(message.id)">{{ action }}</button>
              </li>
            }
          </ul>
        </ds-tab-panel>
      }
    </ds-tabs>
  \`,
  styles: \`
    .count {
      min-width: 16px;
      padding: 1px 5px;
      border-radius: var(--ds-radius-pill);
      background: var(--ds-surface-active);
      color: var(--ds-fg);
      font: var(--ds-type-eyebrow);
      text-align: center;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .messages {
      display: grid;
      gap: var(--ds-gap-sm);
      padding: 0;
      list-style: none;
    }
    .messages li {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--ds-gap-sm);
    }
  \`,
})
export class MailTabs {
  readonly folders = [
    { id: 'inbox', label: 'Входящие', icon: 'inbox', messages: [
      { id: 1, subject: 'Подтверждён маршрут № 18' },
      { id: 2, subject: 'Сводка за смену' },
    ] },
    { id: 'alerts', label: 'Оповещения', icon: 'notifications', messages: [
      { id: 3, subject: 'Изменено время прибытия' },
    ] },
  ];
  readonly read = signal<readonly number[]>([]);

  unread(messages: readonly { id: number }[]): number {
    return messages.filter(message => !this.read().includes(message.id)).length;
  }

  toggleRead(id: number): void {
    this.read.update(ids => ids.includes(id) ? ids.filter(readId => readId !== id) : [...ids, id]);
  }
}`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsTabsComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-object',
  imports: [DsTabsComponent],
  template: \`<ds-tabs aria-label="Карточка объекта" [items]="tabs" [(active)]="active" />\`,
})
export class ObjectComponent {
  readonly tabs = [{ id: 'overview', label: 'Обзор' }, { id: 'history', label: 'История' }];
  readonly active = signal<string | null>('overview');
}`,
  },
} satisfies Record<string, CodeSnippet>;
