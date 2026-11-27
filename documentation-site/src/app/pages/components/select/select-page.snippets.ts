import type { CodeSnippet } from '../../../shared/code-block/code-snippet';
import { objectPickerSnippet } from './object-picker-example.snippet';

export const selectSnippets = {
  multiple: objectPickerSnippet,
  basic: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DsFormFieldComponent, DsSelectComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-select-example',
  imports: [DsFormFieldComponent, DsSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <ds-form-field label="Группа объектов">
      <ds-select [options]="options" [(value)]="selected" />
    </ds-form-field>
    <p role="status">Выбрано: {{ selectedName() }}.</p>
  \`,
  styles: \`
    p {
      margin: var(--ds-gap-md) 0 0;
    }
  \`,
})
export class SelectExampleComponent {
  readonly options = [
    { id: 'trucks', label: 'Грузовики' },
    { id: 'cars', label: 'Легковые' },
    { id: 'bikes', label: 'Велосипеды', disabled: true },
  ];
  readonly selected = signal<string | null>('trucks');
  readonly selectedName = computed(
    () => this.options.find((option) => option.id === this.selected())?.label ?? 'Не выбрано',
  );
}
`,
  },
  placeholder: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DsFormFieldComponent, DsSelectComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-select-example',
  imports: [DsFormFieldComponent, DsSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <ds-form-field label="Тип отчёта">
      <ds-select [options]="options" [(value)]="selected" placeholder="Выберите вариант" />
    </ds-form-field>
  \`,
})
export class SelectExampleComponent {
  readonly options = [
    { id: 'summary', label: 'Сводка' },
    { id: 'details', label: 'Детализация' },
  ];
  readonly selected = signal<string | null>(null);
}
`,
  },
  forms: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  DsButtonComponent, DsErrorDirective, DsFormFieldComponent, DsSelectComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-select-example',
  imports: [
    DsButtonComponent, DsErrorDirective, DsFormFieldComponent, DsSelectComponent, ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <form (submit)="submit($event)">
      <ds-form-field label="Формат отчёта">
        <ds-select [options]="options" [formControl]="format" placeholder="Выберите формат" />
        @if (error()) {
          <div dsError>{{ error() }}</div>
        }
      </ds-form-field>
      <div class="row">
        <button dsButton type="submit">Сохранить</button>
        <button dsButton tone="secondary" type="button" (click)="reset()">Сбросить</button>
      </div>
    </form>
    <p role="status">{{ message() }}</p>
  \`,
  styles: \`
    .row {
      display: flex;
      gap: var(--ds-gap-sm);
      margin-top: var(--ds-gap-md);
    }
  \`,
})
export class SelectExampleComponent {
  readonly options = [
    { id: 'csv', label: 'CSV' },
    { id: 'xlsx', label: 'XLSX' },
  ];
  readonly format = new FormControl<string | null>(null, { validators: Validators.required });
  readonly error = signal<string | undefined>(undefined);
  readonly message = signal('Форма ещё не отправлялась.');

  constructor() {
    this.format.valueChanges.subscribe(() => this.error.set(undefined));
  }

  submit(event: Event): void {
    event.preventDefault();
    if (this.format.invalid) {
      this.format.markAsTouched();
      this.error.set('Выберите формат отчёта.');
      return;
    }
    this.message.set('Отправлено: ' + this.format.value);
  }

  reset(): void {
    this.format.reset();
    this.error.set(undefined);
    this.message.set('Форма сброшена.');
  }
}
`,
  },
  customRows: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  DsFormFieldComponent,
  DsIconComponent,
  DsSelectComponent,
  DsSelectItemDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-select-example',
  imports: [DsFormFieldComponent, DsIconComponent, DsSelectComponent, DsSelectItemDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <ds-form-field label="Объект наблюдения">
      <ds-select [(value)]="sensor">
        @for (sensorOption of sensors; track sensorOption.id) {
          <div dsSelectItem [value]="sensorOption.id" [label]="sensorOption.label">
            <ds-icon [name]="sensorOption.icon" />
            <span class="sensor-copy">
              <span>{{ sensorOption.label }}</span>
              <span class="sensor-detail">{{ sensorOption.detail }}</span>
            </span>
          </div>
        }
      </ds-select>
    </ds-form-field>
  \`,
  styles: \`
    .sensor-copy {
      display: grid;
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .sensor-detail {
      font: var(--ds-type-caption);
      color: var(--ds-fg-muted);
    }
  \`,
})
export class SelectExampleComponent {
  readonly sensors = [
    { id: 'temp-1', label: 'Датчик температуры', detail: 'Прицеп № 12', icon: 'thermostat' },
    { id: 'door-1', label: 'Датчик двери', detail: 'Прицеп № 24', icon: 'door_front' },
  ];
  readonly sensor = signal<string | null>(null);
}
`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsSelectComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-report-group',
  imports: [DsSelectComponent],
  template: \`
    <ds-select [options]="groups" [(value)]="group" />
  \`,
})
export class ReportGroupComponent {
  readonly groups = [
    { id: 'trucks', label: 'Грузовики' },
    { id: 'cars', label: 'Легковые' },
  ];
  readonly group = signal<string | null>('trucks');
}
`,
  },
} satisfies Record<string, CodeSnippet>;
