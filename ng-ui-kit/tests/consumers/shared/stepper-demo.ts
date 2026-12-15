import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  type DsStep,
  DsStepContentDirective,
  DsStepperComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'stepper-demo',
  imports: [DsStepperComponent, DsStepContentDirective],
  template: `
    <ds-stepper aria-label="Импорт" orientation="vertical" [steps]="steps"
      [currentStepId]="current()" (stepSelected)="current.set($event)">
      <ng-template dsStepContent let-step>
        <output>{{ step.label }}</output>
      </ng-template>
    </ds-stepper>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperDemo {
  readonly current = signal(20);
  readonly steps: readonly DsStep<number>[] = [
    { id: 10, label: 'Файл' },
    { id: 20, label: 'Поля' },
    { id: 30, label: 'Итог' },
  ];
}
