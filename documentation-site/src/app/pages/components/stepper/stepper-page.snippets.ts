import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const stepperSnippets = {
  basic: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsStepperComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-stepper-basic',
  imports: [DsButtonComponent, DsStepperComponent],
  template: \`
    <ds-stepper aria-label="Создание рейса" [steps]="routeSteps"
      [currentStepId]="routeStep()" (stepSelected)="routeStep.set($event)" />
    <div class="actions">
      <button dsButton tone="secondary" [disabled]="routeStep() === 1"
        (click)="routeStep.set(routeStep() - 1)">Назад</button>
      <button dsButton [disabled]="routeStep() === routeSteps.length"
        (click)="routeStep.set(routeStep() + 1)">Далее</button>
    </div>
  \`,
  styles: \`
    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ds-gap-sm);
      margin-top: var(--ds-gap-md);
    }
  \`,
})
export class BasicExample {
  readonly routeStep = signal(2);
  readonly routeSteps = [
    { id: 1, label: 'Маршрут' },
    { id: 2, label: 'Транспорт' },
    { id: 3, label: 'Водитель' },
    { id: 4, label: 'Проверка' },
  ];
}`,
  },
  content: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsCheckboxComponent,
  DsStepContentDirective,
  DsStepperComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-stepper-content',
  imports: [DsButtonComponent, DsCheckboxComponent, DsStepContentDirective, DsStepperComponent],
  template: \`
    <ds-stepper aria-label="Состав отчёта" [steps]="reportSteps"
      [currentStepId]="reportStep()" (stepSelected)="reportStep.set($event)">
      <ng-template dsStepContent let-step>
        @if (step.id === 'settings') {
          <ds-checkbox label="Включить остановки"
            [checked]="includeStops()" (checkedChange)="includeStops.set($event)" />
        } @else {
          <p role="status">В отчёте будут {{ includeStops() ? 'поездки и остановки' : 'только поездки' }}.</p>
        }
      </ng-template>
    </ds-stepper>
    <div class="actions">
      <button dsButton (click)="reportStep.set(reportStep() === 'settings' ? 'review' : 'settings')">
        {{ reportStep() === 'settings' ? 'Проверить' : 'Изменить' }}
      </button>
    </div>
  \`,
  styles: \`
    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ds-gap-sm);
      margin-top: var(--ds-gap-md);
    }
  \`,
})
export class ContentExample {
  readonly reportStep = signal('settings');
  readonly includeStops = signal(true);
  readonly reportSteps = [
    { id: 'settings', label: 'Настройки', subtitle: 'Поездки за неделю' },
    { id: 'review', label: 'Проверка', subtitle: 'Состав отчёта' },
  ];
}`,
  },
  vertical: {
    language: 'typescript',
    code: `import {
  afterNextRender, Component, ElementRef, inject, Injector, signal, viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  DsButtonComponent,
  DsErrorDirective,
  DsFormFieldComponent,
  DsInputDirective,
  DsStepContentDirective,
  DsStepperComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-stepper-vertical',
  imports: [
    ReactiveFormsModule,
    DsButtonComponent,
    DsErrorDirective,
    DsFormFieldComponent,
    DsInputDirective,
    DsStepContentDirective,
    DsStepperComponent,
  ],
  template: \`
    <ds-stepper aria-label="Полевые работы" orientation="vertical" [steps]="workSteps"
      [currentStepId]="workStep()" (stepSelected)="workStep.set($event)">
      <ng-template dsStepContent let-step>
        @switch (step.id) {
          @case ('operation') {
            <ds-form-field label="Название операции" collapseEmptyMessages>
              <input #workTarget dsInput [formControl]="operation" />
              @if (operation.touched && operation.invalid) {
                <span dsError>Обязательное поле.</span>
              }
            </ds-form-field>
            <div class="actions">
              <button dsButton [disabled]="operation.invalid" (click)="goToWorkStep('area')">Далее</button>
            </div>
          }
          @case ('area') {
            <ds-form-field label="Площадь, га" collapseEmptyMessages>
              <input #workTarget dsInput type="number" [formControl]="area" />
              @if (area.touched && area.invalid) {
                <span dsError>Укажите площадь от 1 га.</span>
              }
            </ds-form-field>
            <div class="actions">
              <button dsButton tone="secondary" (click)="goToWorkStep('operation')">Назад</button>
              <button dsButton [disabled]="area.invalid" (click)="goToWorkStep('result')">Далее</button>
            </div>
          }
          @case ('result') {
            <p #workTarget tabindex="-1" role="status">{{ operation.value }} · {{ area.value }} га</p>
            <div class="actions">
              <button dsButton tone="secondary" (click)="goToWorkStep('area')">Назад</button>
            </div>
          }
        }
      </ng-template>
    </ds-stepper>
  \`,
  styles: \`
    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ds-gap-sm);
      margin-top: var(--ds-gap-md);
    }
  \`,
})
export class VerticalExample {
  readonly workStep = signal('operation');
  readonly workSteps = [
    { id: 'operation', label: 'Операция' },
    { id: 'area', label: 'Площадь' },
    { id: 'result', label: 'Итог' },
  ];
  readonly operation = new FormControl('Посев пшеницы', {
    nonNullable: true,
    validators: Validators.required,
  });
  readonly area = new FormControl(125, [Validators.required, Validators.min(1)]);
  private readonly injector = inject(Injector);
  private readonly workTarget = viewChild<ElementRef<HTMLElement>>('workTarget');

  goToWorkStep(id: string): void {
    this.workStep.set(id);
    afterNextRender(() => this.workTarget()?.nativeElement.focus(), { injector: this.injector });
  }
}`,
  },
  access: {
    language: 'typescript',
    code: `import { Component, computed, signal } from '@angular/core';
import {
  DsCheckboxComponent,
  DsStepperComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-stepper-access',
  imports: [DsCheckboxComponent, DsStepperComponent],
  template: \`
    <ds-stepper aria-label="Импорт объектов" [steps]="importSteps()"
      [currentStepId]="importStep()" (stepSelected)="importStep.set($event)" />
    <div class="actions">
      <ds-checkbox label="Разрешить переход к проверке"
        [disabled]="importStep() === 'check'"
        [checked]="allowReview()" (checkedChange)="allowReview.set($event)" />
    </div>
  \`,
  styles: \`
    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ds-gap-sm);
      margin-top: var(--ds-gap-md);
    }
  \`,
})
export class AccessExample {
  readonly importStep = signal('columns');
  readonly allowReview = signal(false);
  readonly importSteps = computed(() => [
    { id: 'file', label: 'Файл', subtitle: 'Объекты.csv', selectable: false },
    { id: 'columns', label: 'Поля', subtitle: 'Сопоставление' },
    { id: 'check', label: 'Проверка', completed: true, selectable: this.allowReview() },
  ]);
}`,
  },
  progress: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsStepperComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-stepper-progress',
  imports: [DsButtonComponent, DsStepperComponent],
  template: \`
    <ds-stepper aria-label="Обработка треков" [steps]="progressSteps"
      [currentStepId]="progress()" />
    <div class="actions">
      <button dsButton tone="secondary" (click)="progress.set((progress() + 1) % progressSteps.length)">
        {{ progress() === progressSteps.length - 1 ? 'Начать сначала' : 'Следующий этап' }}
      </button>
      <span role="status">{{ progressSteps[progress()].label }}</span>
    </div>
  \`,
  styles: \`
    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ds-gap-sm);
      margin-top: var(--ds-gap-md);
    }
  \`,
})
export class ProgressExample {
  readonly progress = signal(0);
  readonly progressSteps = [
    'Получение данных', 'Фильтрация', 'Привязка к дорогам', 'Построение маршрута',
    'Расчёт пробега', 'Сводка', 'Сохранение',
  ].map((label, id) => ({ id, label, selectable: false }));
}`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsStepperComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-stepper-usage',
  imports: [DsStepperComponent],
  template: \`
    <ds-stepper aria-label="Отправка" [steps]="steps" [currentStepId]="current()"
      (stepSelected)="current.set($event)" />
  \`,
})
export class UsageExample {
  readonly current = signal('review');
  readonly steps = [
    { id: 'address', label: 'Адрес' },
    { id: 'review', label: 'Проверка', selectable: true },
  ];
}`,
  },
} satisfies Record<string, CodeSnippet>;
