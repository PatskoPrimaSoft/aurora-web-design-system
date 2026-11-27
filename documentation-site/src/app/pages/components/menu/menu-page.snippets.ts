import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const menuSnippets = {
  basic: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DsButtonComponent, DsMenuComponent, DsMenuItem, DsMenuTriggerDirective } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-menu-example',
  imports: [DsButtonComponent, DsMenuComponent, DsMenuTriggerDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <button dsButton type="button" [dsMenuTrigger]="periodMenu">Период</button>
    <ds-menu #periodMenu [items]="items()" (itemActivated)="period.set($event)"></ds-menu>
    <p role="status">Отчёт за период: {{ periodName() }}.</p>
  \`,
  styles: \`
    p {
      margin: var(--ds-gap-md) 0 0;
    }
  \`,
})
export class MenuExampleComponent {
  readonly period = signal<string | null>('week');
  readonly periodName = computed(
    () => ({ day: 'Сегодня', week: 'За неделю', month: 'За месяц' })[this.period() ?? ''] ?? 'Не выбран',
  );
  readonly items = computed<DsMenuItem[]>(() => [
    { id: 'day', label: 'Сегодня', checked: this.period() === 'day' },
    { id: 'week', label: 'За неделю', checked: this.period() === 'week' },
    { id: 'month', label: 'За месяц', checked: this.period() === 'month' },
    { id: 'custom', label: 'Произвольный период', disabled: true },
  ]);
}
`,
  },
  actions: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsIconComponent,
  DsMenuComponent,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-menu-example',
  imports: [DsButtonComponent, DsIconComponent, DsMenuComponent, DsMenuItemDirective, DsMenuTriggerDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <button dsButton tone="secondary" type="button" [dsMenuTrigger]="objectMenu">
      Объект «Насос-4»
    </button>
    <ds-menu #objectMenu>
      <button ds-menu-item type="button" (click)="runAction('Переименовать')">
        <span>Переименовать</span>
        <ds-icon class="action-icon" name="edit" />
      </button>
      <button ds-menu-item type="button" (click)="runAction('Дублировать')">
        <span>Дублировать</span>
        <ds-icon class="action-icon" name="content_copy" />
      </button>
      <button ds-menu-item type="button" danger (click)="runAction('Удалить')">
        <span>Удалить</span>
        <ds-icon class="action-icon" name="delete" />
      </button>
    </ds-menu>
    <p role="status">{{ action() }}</p>
  \`,
  styles: \`
    .action-icon {
      order: -1;
    }
    p {
      margin: var(--ds-gap-md) 0 0;
    }
  \`,
})
export class MenuExampleComponent {
  readonly action = signal('Действий пока не было.');

  runAction(label: string): void {
    this.action.set(label + ' — действие выполнено.');
  }
}
`,
  },
  disabled: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DsButtonComponent, DsMenuComponent, DsMenuItem, DsMenuTriggerDirective } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-menu-example',
  imports: [DsButtonComponent, DsMenuComponent, DsMenuTriggerDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <button dsButton tone="secondary" type="button" [dsMenuTrigger]="exportMenu">
      Экспорт списка
    </button>
    <ds-menu #exportMenu [items]="formats" (itemActivated)="run($event)"></ds-menu>
    <p role="status">{{ note() }} Отчёты XLSX и PDF недоступны для вашей роли.</p>
  \`,
  styles: \`
    p {
      margin: var(--ds-gap-md) 0 0;
    }
  \`,
})
export class MenuExampleComponent {
  readonly formats: DsMenuItem[] = [
    { id: 'csv', label: 'Значения для таблиц' },
    { id: 'xlsx', label: 'Отчёт XLSX', disabled: true },
    { id: 'pdf', label: 'Печатная форма PDF', disabled: true },
  ];
  readonly note = signal('Экспорт не запускался.');

  run(id: string): void {
    this.note.set((this.formats.find((item) => item.id === id)?.label ?? id) + ' — экспорт запущен.');
  }
}
`,
  },
  overflow: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DsButtonComponent, DsMenuComponent, DsMenuItem, DsMenuTriggerDirective } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-menu-example',
  imports: [DsButtonComponent, DsMenuComponent, DsMenuItemDirective, DsMenuTriggerDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <button dsButton tone="secondary" type="button" [dsMenuTrigger]="monthMenu">
      Отчётный месяц
    </button>
    <ds-menu #monthMenu [items]="months" (itemActivated)="month.set($event)"></ds-menu>
    <p role="status">Выбран месяц: {{ monthName() }}.</p>
  \`,
  styles: \`
    p {
      margin: var(--ds-gap-md) 0 0;
    }
  \`,
})
export class MenuExampleComponent {
  readonly months: DsMenuItem[] = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']
    .map((label, index) => ({ id: \`m-\${index + 1}\`, label }));
  readonly month = signal<string | null>(null);
  readonly monthName = computed(
    () => this.months.find((option) => option.id === this.month())?.label ?? 'Не выбран',
  );
}
`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsMenuComponent, DsMenuTriggerDirective } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-report-period',
  imports: [DsMenuComponent, DsMenuTriggerDirective],
  template: \`
    <button dsButton type="button" [dsMenuTrigger]="menu">Период</button>
    <ds-menu #menu [items]="items" (itemActivated)="period.set($event)"></ds-menu>
    <p role="status">Период: {{ period() }}.</p>
  \`,
})
export class ReportPeriodComponent {
  readonly items = [
    { id: 'day', label: 'Сегодня' },
    { id: 'week', label: 'За неделю' },
  ];
  readonly period = signal<string | null>('week');
}
`,
  },
} satisfies Record<string, CodeSnippet>;
