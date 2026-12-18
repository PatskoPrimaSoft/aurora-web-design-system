import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DsTimepickerComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'timepicker-demo',
  imports: [DsTimepickerComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ds-timepicker aria-label="Начало смены" [formControl]="time" showSeconds />
    <output>{{ time.value }}</output>
  `,
})
export class TimepickerDemo {
  readonly time = new FormControl(0);
}
