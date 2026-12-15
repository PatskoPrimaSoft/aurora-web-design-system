import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AuroraScopeDirective,
  DsButtonComponent,
  DsCheckboxComponent,
  DsErrorDirective,
  DsFormFieldComponent,
  DsInputDirective,
  DsStepContentDirective,
  DsStepperComponent,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { stepperSnippets } from './stepper-page.snippets';

@Component({
  selector: 'aurora-stepper-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    ExampleBlockComponent,
    AuroraScopeDirective,
    ReactiveFormsModule,
    DsButtonComponent,
    DsCheckboxComponent,
    DsErrorDirective,
    DsFormFieldComponent,
    DsInputDirective,
    DsStepContentDirective,
    DsStepperComponent,
  ],
  templateUrl: './stepper-page.component.html',
  styleUrl: './stepper-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = stepperSnippets;

  protected readonly routeStep = signal(2);
  protected readonly routeSteps = [
    { id: 1, label: 'Маршрут' },
    { id: 2, label: 'Транспорт' },
    { id: 3, label: 'Водитель' },
    { id: 4, label: 'Проверка' },
  ];

  protected readonly reportStep = signal('settings');
  protected readonly includeStops = signal(true);
  protected readonly reportSteps = [
    { id: 'settings', label: 'Настройки', subtitle: 'Поездки за неделю' },
    { id: 'review', label: 'Проверка', subtitle: 'Состав отчёта' },
  ];

  protected readonly workStep = signal('operation');
  protected readonly workSteps = [
    { id: 'operation', label: 'Операция' },
    { id: 'area', label: 'Площадь' },
    { id: 'result', label: 'Итог' },
  ];
  protected readonly operation = new FormControl('Посев пшеницы', {
    nonNullable: true,
    validators: Validators.required,
  });
  protected readonly area = new FormControl(125, [Validators.required, Validators.min(1)]);
  private readonly injector = inject(Injector);
  private readonly workTarget = viewChild<ElementRef<HTMLElement>>('workTarget');

  protected goToWorkStep(id: string): void {
    this.workStep.set(id);
    afterNextRender(() => this.workTarget()?.nativeElement.focus(), { injector: this.injector });
  }

  protected readonly importStep = signal('columns');
  protected readonly allowReview = signal(false);
  protected readonly importSteps = computed(() => [
    { id: 'file', label: 'Файл', subtitle: 'Объекты.csv', selectable: false },
    { id: 'columns', label: 'Поля', subtitle: 'Сопоставление' },
    { id: 'check', label: 'Проверка', completed: true, selectable: this.allowReview() },
  ]);

  protected readonly progress = signal(0);
  protected readonly progressSteps = [
    'Получение данных',
    'Фильтрация',
    'Привязка к дорогам',
    'Построение маршрута',
    'Расчёт пробега',
    'Сводка',
    'Сохранение',
  ].map((label, id) => ({ id, label, selectable: false }));
}
