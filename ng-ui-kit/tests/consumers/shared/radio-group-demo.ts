import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DsRadioGroupComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'radio-group-demo',
  imports: [DsRadioGroupComponent, ReactiveFormsModule],
  template: `
    <ds-radio-group label="Какие уведомления получать" [options]="notifyOptions"
      hint="Настройка применяется сразу" [(value)]="notify"></ds-radio-group>
    <output id="radio-value">{{ notify }}</output>
    <ds-radio-group label="Формат отчёта" [options]="formatOptions"
      [formControl]="format"></ds-radio-group>
    <output id="radio-form-value">{{ format.value }}</output>
    <button id="radio-set" (click)="format.setValue('xlsx')">xlsx</button>
    <button id="radio-disable" (click)="format.disable()">Запретить</button>
    <button id="radio-reset" (click)="format.reset('csv')">Сброс</button>
  `,
})
export class RadioGroupDemo {
  notify = 'important';
  readonly notifyOptions = [
    { value: 'all', label: 'Все события' },
    { value: 'important', label: 'Только важные', description: 'Тревоги и потеря связи' },
    { value: 'none', label: 'Не получать', disabled: true },
  ] as const;
  readonly format = new FormControl('csv', { nonNullable: true });
  readonly formatOptions = [
    { value: 'csv', label: 'CSV' },
    { value: 'xlsx', label: 'XLSX' },
  ];
}
