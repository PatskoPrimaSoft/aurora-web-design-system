import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const radioGroupSnippets = {
  basic: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DsRadioGroupComponent, type DsRadioOption } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-radio-example',
  imports: [DsRadioGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <ds-radio-group label="Какие уведомления получать"
      [options]="options"
      [value]="notify()"
      (valueChange)="notify.set($event)"></ds-radio-group>
    <p role="status">Уведомления: {{ labelOf(notify()) }}.</p>
  \`,
  styles: \`
    p {
      margin: var(--ds-gap-md) 0 0;
    }
  \`,
})
export class RadioExampleComponent {
  readonly options: DsRadioOption[] = [
    { value: 'all', label: 'Все события' },
    { value: 'important', label: 'Только важные', description: 'Тревоги и потеря связи' },
    { value: 'none', label: 'Не получать' },
  ];
  readonly notify = signal('important');
  labelOf(value: string): string {
    return this.options.find((option) => option.value === value)?.label ?? '';
  }
}
`,
  },
  required: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DsButtonComponent, DsRadioGroupComponent, type DsRadioOption } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-radio-example',
  imports: [DsRadioGroupComponent, DsButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <ds-radio-group label="Способ отправки отчёта"
      required
      hint="Отчёт формируется раз в сутки."
      [options]="options"
      [value]="delivery()"
      (valueChange)="onDeliveryChange($event)"
      [error]="error()"></ds-radio-group>
    <button dsButton type="button" (click)="send()">Отправить отчёт</button>
    <p role="status">{{ message() }}</p>
  \`,
  styles: \`
    button {
      margin-top: var(--ds-gap-md);
    }
    p {
      margin: var(--ds-gap-xs) 0 0;
    }
  \`,
})
export class RadioExampleComponent {
  readonly options: DsRadioOption[] = [
    { value: 'email', label: 'На почту', description: 'PDF на адрес профиля' },
    { value: 'portal', label: 'В раздел отчётов' },
  ];
  readonly delivery = signal<string | null>(null);
  readonly sent = signal(false);
  // Момент показа ошибки задаёт приложение; ошибка заменяет подсказку.
  readonly error = computed(() =>
    this.sent() && !this.delivery() ? 'Выберите способ отправки отчёта.' : undefined,
  );
  readonly message = computed(() =>
    this.sent() && this.delivery()
      ? 'Отчёт будет отправлен: ' + this.labelOf(this.delivery()!)
      : 'Выберите способ и отправьте отчёт.',
  );
  send(): void {
    this.sent.set(true);
  }
  onDeliveryChange(value: string): void {
    this.delivery.set(value);
    this.sent.set(false);
  }
  labelOf(value: string): string {
    return this.options.find((option) => option.value === value)?.label ?? '';
  }
}
`,
  },
  horizontal: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DsRadioGroupComponent, type DsRadioOption } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-radio-example',
  imports: [DsRadioGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <ds-radio-group label="Область отчёта"
      orientation="horizontal"
      [options]="options"
      [value]="area()"
      (valueChange)="area.set($event)"></ds-radio-group>
  \`,
  styles: \`
    :host {
      display: block;
      max-width: 560px;
    }
  \`,
})
export class RadioExampleComponent {
  readonly options: DsRadioOption[] = [
    { value: 'own', label: 'Объекты моего подразделения' },
    {
      value: 'all',
      label: 'Все объекты северо-западного подразделения и связанных организаций',
      description: 'Недоступно для вашей роли',
      disabled: true,
    },
  ];
  readonly area = signal('own');
}
`,
  },
  disabled: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DsRadioGroupComponent, type DsRadioOption } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-radio-example',
  imports: [DsRadioGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <ds-radio-group label="Что выгружать в отчёт"
      [options]="options"
      [value]="export()"
      (valueChange)="export.set($event)"></ds-radio-group>
  \`,
})
export class RadioExampleComponent {
  readonly options: DsRadioOption[] = [
    { value: 'tracks', label: 'Треки за период' },
    { value: 'stops', label: 'Остановки и стоянки' },
    { value: 'video', label: 'Видео фрагментов', description: 'Недоступно для вашей роли', disabled: true },
  ];
  readonly export = signal('tracks');
}
`,
  },
  forms: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DsButtonComponent, DsRadioGroupComponent, type DsRadioOption } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-radio-example',
  imports: [DsRadioGroupComponent, DsButtonComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <form (submit)="submit($event)">
      <ds-radio-group label="Формат отчёта"
        hint="XLSX открывается в программах работы с таблицами."
        [options]="options"
        [formControl]="format"
        [error]="error()"></ds-radio-group>
      <div class="row">
        <button dsButton type="submit">Сохранить</button>
        <button dsButton tone="secondary" type="button" (click)="reset()">Сбросить</button>
        <button dsButton tone="ghost" type="button" (click)="format.setValue(null)">
          Очистить выбор
        </button>
        <button dsButton tone="ghost" type="button" (click)="toggleDisabled()">
          {{ format.disabled ? 'Разрешить' : 'Заблокировать' }}
        </button>
      </div>
    </form>
    <p>Значение: <code>{{ format.value }}</code>, touched: <code>{{ format.touched }}</code></p>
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
export class RadioExampleComponent {
  readonly options: DsRadioOption[] = [
    { value: 'csv', label: 'CSV', description: 'Для обработки в других программах' },
    { value: 'xlsx', label: 'XLSX', description: 'Для работы с таблицей' },
  ];
  readonly format = new FormControl<string | null>('csv', { validators: Validators.required });
  readonly error = signal<string | undefined>(undefined);
  readonly message = signal('Форма ещё не отправлялась.');

  constructor() {
    // Пользовательский выбор снимает ошибку; программные setValue — тоже.
    this.format.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.error.set(undefined));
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
    this.format.reset('csv');
    this.error.set(undefined);
    this.message.set('Форма сброшена.');
  }

  toggleDisabled(): void {
    if (this.format.disabled) this.format.enable();
    else this.format.disable();
  }
}
`,
  },
  states: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DsRadioGroupComponent, type DsRadioOption } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-radio-example',
  imports: [DsRadioGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <div class="columns">
      <ds-radio-group label="Доступная группа"
        [options]="options"
        [value]="current()"
        (valueChange)="current.set($event)"></ds-radio-group>
      <ds-radio-group label="Заблокированная группа"
        [options]="options"
        [value]="'chosen'"
        disabled></ds-radio-group>
    </div>
  \`,
  styles: \`
    .columns {
      display: flex;
      align-items: flex-start;
      gap: var(--ds-gap-xl);
      flex-wrap: wrap;
    }
  \`,
})
export class RadioExampleComponent {
  readonly options: DsRadioOption[] = [
    { value: 'plain', label: 'Обычный вариант' },
    { value: 'described', label: 'Вариант с пояснением', description: 'Пояснение уточняет назначение варианта' },
    { value: 'chosen', label: 'Выбранный заранее вариант' },
  ];
  readonly current = signal('chosen');
}
`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsRadioGroupComponent, type DsRadioOption } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-report-format',
  imports: [DsRadioGroupComponent],
  template: \`
    <ds-radio-group label="Формат отчёта"
      [options]="options"
      [value]="format()"
      (valueChange)="format.set($event)"></ds-radio-group>
  \`,
})
export class ReportFormatComponent {
  readonly options: DsRadioOption[] = [
    { value: 'csv', label: 'CSV' },
    { value: 'xlsx', label: 'XLSX' },
  ];
  readonly format = signal('csv');
}
`,
  },
} satisfies Record<string, CodeSnippet>;
