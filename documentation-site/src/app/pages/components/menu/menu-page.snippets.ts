import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const menuSnippets = {
  basic: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  DsMenuComponent,
  DsMenuDividerDirective,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-menu-example',
  imports: [DsMenuComponent, DsMenuDividerDirective, DsMenuItemDirective, DsMenuTriggerDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <button dsButton type="button" [dsMenuTrigger]="periodMenu">Период</button>
    <ds-menu #periodMenu>
      @for (option of options; track option.value) {
        <button dsMenuItem type="button" [checked]="period() === option.value"
          (click)="period.set(option.value)">{{ option.label }}</button>
      }
      <div dsMenuDivider></div>
      <button dsMenuItem type="button" disabled>Произвольный период</button>
    </ds-menu>
    <p role="status">Отчёт за период: {{ periodName() }}.</p>
  \`,
  styles: \`
    p {
      margin: var(--ds-gap-md) 0 0;
    }
  \`,
})
export class MenuExampleComponent {
  readonly options = [
    { value: 'day', label: 'Сегодня' },
    { value: 'week', label: 'За неделю' },
    { value: 'month', label: 'За месяц' },
  ];
  readonly period = signal<string | null>('week');
  readonly periodName = computed(
    () => this.options.find((option) => option.value === this.period())?.label ?? 'Не выбран',
  );
}
`,
  },
  actions: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsMenuComponent,
  DsMenuDividerDirective,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-menu-example',
  imports: [DsButtonComponent, DsMenuComponent, DsMenuDividerDirective, DsMenuItemDirective, DsMenuTriggerDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <button dsButton tone="secondary" type="button" [dsMenuTrigger]="objectMenu">Объект «Насос-4»</button>
    <ds-menu #objectMenu>
      <button dsMenuItem type="button" (click)="run('Переименование')">Переименовать</button>
      <button dsMenuItem type="button" (click)="run('Дублирование')">Дублировать</button>
      <div dsMenuDivider></div>
      <button dsMenuItem type="button" (click)="run('Удаление')">Удалить</button>
    </ds-menu>
    <p role="status">{{ action() }}</p>
  \`,
  styles: \`
    p {
      margin: var(--ds-gap-md) 0 0;
    }
  \`,
})
export class MenuExampleComponent {
  readonly action = signal('Действий пока не было.');

  run(action: string): void {
    this.action.set(action + ' — действие выполнено.');
  }
}
`,
  },
  disabled: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsMenuComponent,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-menu-example',
  imports: [DsButtonComponent, DsMenuComponent, DsMenuItemDirective, DsMenuTriggerDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <button dsButton tone="secondary" type="button" [dsMenuTrigger]="exportMenu">Экспорт списка</button>
    <ds-menu #exportMenu>
      @for (format of formats; track format.value) {
        <button dsMenuItem type="button" [disabled]="format.disabled"
          (click)="run(format.label)">{{ format.label }}</button>
      }
    </ds-menu>
    <p role="status">{{ note() }} Отчёты XLSX и PDF недоступны для вашей роли.</p>
  \`,
  styles: \`
    p {
      margin: var(--ds-gap-md) 0 0;
    }
  \`,
})
export class MenuExampleComponent {
  readonly formats = [
    { value: 'csv', label: 'Значения для таблиц', disabled: false },
    { value: 'xlsx', label: 'Отчёт XLSX', disabled: true },
    { value: 'pdf', label: 'Печатная форма PDF', disabled: true },
  ];
  readonly note = signal('Экспорт не запускался.');

  run(label: string): void {
    this.note.set(label + ' — экспорт запущен.');
  }
}
`,
  },
  overflow: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsMenuComponent,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-menu-example',
  imports: [DsButtonComponent, DsMenuComponent, DsMenuItemDirective, DsMenuTriggerDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <button dsButton tone="secondary" type="button" [dsMenuTrigger]="monthMenu">Отчётный месяц</button>
    <ds-menu #monthMenu>
      @for (option of months; track option.value) {
        <button dsMenuItem type="button" [checked]="month() === option.value"
          (click)="month.set(option.value)">{{ option.label }}</button>
      }
    </ds-menu>
    <p role="status">Выбран месяц: {{ monthName() }}.</p>
  \`,
  styles: \`
    p {
      margin: var(--ds-gap-md) 0 0;
    }
  \`,
})
export class MenuExampleComponent {
  readonly months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']
    .map((label, index) => ({ value: \`m-\${index + 1}\`, label }));
  readonly month = signal<string | null>(null);
  readonly monthName = computed(
    () => this.months.find((option) => option.value === this.month())?.label ?? 'Не выбран',
  );
}
`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component, computed, signal } from '@angular/core';
import {
  DsMenuComponent,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-report-period',
  imports: [DsMenuComponent, DsMenuItemDirective, DsMenuTriggerDirective],
  template: \`
    <button dsButton type="button" [dsMenuTrigger]="periodMenu">Период</button>
    <ds-menu #periodMenu>
      <button dsMenuItem type="button" [checked]="period() === 'day'" (click)="period.set('day')">Сегодня</button>
      <button dsMenuItem type="button" [checked]="period() === 'week'" (click)="period.set('week')">За неделю</button>
    </ds-menu>
    <p role="status">Период: {{ label() }}.</p>
  \`,
})
export class ReportPeriodComponent {
  readonly period = signal<string | null>('week');
  readonly label = computed(() => (this.period() === 'day' ? 'Сегодня' : 'За неделю'));
}
`,
  },
} satisfies Record<string, CodeSnippet>;
