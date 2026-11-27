import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AuroraScopeDirective,
  DsButtonComponent,
  DsErrorDirective,
  DsFormFieldComponent,
  DsIconComponent,
  DsSelectComponent,
  DsSelectItemDirective,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { ObjectPickerExampleComponent } from './object-picker-example.component';
import { selectSnippets } from './select-page.snippets';

interface TransportOption {
  readonly id: string;
  readonly label: string;
  readonly disabled?: boolean;
}

@Component({
  selector: 'aurora-select-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    ExampleBlockComponent,
    ObjectPickerExampleComponent,
    AuroraScopeDirective,
    DsFormFieldComponent,
    DsButtonComponent,
    DsErrorDirective,
    DsIconComponent,
    DsSelectComponent,
    DsSelectItemDirective,
    ReactiveFormsModule,
  ],
  templateUrl: './select-page.component.html',
  styleUrl: './select-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = selectSnippets;

  protected readonly transportOptions: TransportOption[] = [
    { id: 'trucks', label: 'Грузовики' },
    { id: 'cars', label: 'Легковые' },
    { id: 'bikes', label: 'Велосипеды', disabled: true },
  ];
  protected readonly transport = signal<string | null>('trucks');
  protected readonly transportName = computed(
    () =>
      this.transportOptions.find((option) => option.id === this.transport())?.label ?? 'Не выбрано',
  );

  protected readonly emptyValue = signal<string | null>(null);

  protected readonly formatOptions: TransportOption[] = [
    { id: 'csv', label: 'CSV' },
    { id: 'xlsx', label: 'XLSX' },
  ];
  protected readonly format = new FormControl<string | null>(null, {
    validators: Validators.required,
  });
  protected readonly formatError = signal<string | undefined>(undefined);
  protected readonly formatMessage = signal('Форма ещё не отправлялась.');

  protected readonly sensors = [
    { id: 'temp-1', label: 'Датчик температуры', detail: 'Прицеп № 12', icon: 'thermostat' },
    { id: 'door-1', label: 'Датчик двери', detail: 'Прицеп № 24', icon: 'door_front' },
  ];
  protected readonly sensor = signal<string | null>(null);

  constructor() {
    // Пользовательский выбор снимает ошибку; программные setValue — тоже.
    this.format.valueChanges.subscribe(() => this.formatError.set(undefined));
  }

  protected submitFormat(event: Event): void {
    event.preventDefault();
    if (this.format.invalid) {
      this.format.markAsTouched();
      this.formatError.set('Выберите формат отчёта.');
      return;
    }
    this.formatMessage.set('Отправлено: ' + this.format.value);
  }

  protected resetFormat(): void {
    this.format.reset();
    this.formatError.set(undefined);
    this.formatMessage.set('Форма сброшена.');
  }
}
