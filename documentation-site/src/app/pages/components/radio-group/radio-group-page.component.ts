import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AuroraScopeDirective,
  DsButtonComponent,
  DsRadioGroupComponent,
  type DsRadioOption,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { radioGroupSnippets } from './radio-group-page.snippets';

@Component({
  selector: 'aurora-radio-group-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    ExampleBlockComponent,
    AuroraScopeDirective,
    DsRadioGroupComponent,
    DsButtonComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './radio-group-page.component.html',
  styleUrl: './radio-group-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioGroupPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = radioGroupSnippets;
  protected readonly notifyOptions: DsRadioOption[] = [
    { value: 'all', label: 'Все события' },
    { value: 'important', label: 'Только важные', description: 'Тревоги и потеря связи' },
    { value: 'none', label: 'Не получать' },
  ];
  protected readonly notify = signal('important');
  protected readonly notifyName = computed(
    () => this.notifyOptions.find((option) => option.value === this.notify())?.label ?? '',
  );
  protected readonly deliveryOptions: DsRadioOption[] = [
    { value: 'email', label: 'На почту', description: 'PDF на адрес профиля' },
    { value: 'portal', label: 'В раздел отчётов' },
  ];
  protected readonly delivery = signal<string | null>(null);
  protected readonly deliverySent = signal(false);
  // Момент показа ошибки задаёт приложение; ошибка заменяет подсказку.
  protected readonly deliveryError = computed(() =>
    this.deliverySent() && !this.delivery() ? 'Выберите способ отправки отчёта.' : undefined,
  );
  protected readonly deliveryName = computed(
    () => this.deliveryOptions.find((option) => option.value === this.delivery())?.label ?? '',
  );
  protected readonly areaOptions: DsRadioOption[] = [
    { value: 'own', label: 'Объекты моего подразделения' },
    {
      value: 'all',
      label: 'Все объекты северо-западного подразделения и связанных организаций',
      description: 'Недоступно для вашей роли',
      disabled: true,
    },
  ];
  protected readonly area = signal('own');
  protected readonly exportOptions: DsRadioOption[] = [
    { value: 'tracks', label: 'Треки за период' },
    { value: 'stops', label: 'Остановки и стоянки' },
    {
      value: 'video',
      label: 'Видео фрагментов',
      description: 'Недоступно для вашей роли',
      disabled: true,
    },
  ];
  protected readonly exportValue = signal('tracks');
  protected readonly statesOptions: DsRadioOption[] = [
    { value: 'plain', label: 'Обычный вариант' },
    {
      value: 'described',
      label: 'Вариант с пояснением',
      description: 'Пояснение уточняет назначение варианта',
    },
    { value: 'chosen', label: 'Выбранный заранее вариант' },
  ];
  protected readonly statesValue = signal('chosen');
  protected readonly formatOptions: DsRadioOption[] = [
    { value: 'csv', label: 'CSV', description: 'Для обработки в других программах' },
    { value: 'xlsx', label: 'XLSX', description: 'Для работы с таблицей' },
  ];
  protected readonly format = new FormControl<string | null>('csv', {
    validators: Validators.required,
  });
  protected readonly formatError = signal<string | undefined>(undefined);
  protected readonly formMessage = signal('Форма ещё не отправлялась.');

  constructor() {
    // Пользовательский выбор снимает ошибку; программные setValue — тоже.
    this.format.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.formatError.set(undefined));
  }

  protected sendReport(): void {
    this.deliverySent.set(true);
  }

  protected onDeliveryChange(value: string): void {
    this.delivery.set(value);
    this.deliverySent.set(false);
  }

  protected submitFormat(event: Event): void {
    event.preventDefault();
    if (this.format.invalid) {
      this.format.markAsTouched();
      this.formatError.set('Выберите формат отчёта.');
      return;
    }
    this.formMessage.set('Отправлено: ' + this.format.value);
  }

  protected resetFormat(): void {
    this.format.reset('csv');
    this.formatError.set(undefined);
    this.formMessage.set('Форма сброшена.');
  }

  protected toggleFormatDisabled(): void {
    if (this.format.disabled) this.format.enable();
    else this.format.disable();
  }
}
