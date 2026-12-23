import { Component, ElementRef, computed, signal, viewChild } from '@angular/core';
import {
  DsButtonComponent,
  DsFormFieldComponent,
  DsMenuComponent,
  DsMenuItem,
  DsMenuTriggerDirective,
  DsPanelComponent,
  DsSelectComponent,
  DsSelectItemDirective,
  DsTriggerDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'menu-demo',
  imports: [
    DsButtonComponent,
    DsFormFieldComponent,
    DsMenuComponent,
    DsMenuTriggerDirective,
    DsPanelComponent,
    DsSelectComponent,
    DsSelectItemDirective,
    DsTriggerDirective,
  ],
  // Приложение-диалог слушает Escape на document: меню внутри диалога обязано
  // забрать первое нажатие себе и не пустить событие до этого слушателя.
  host: { '(document:keydown.escape)': 'closeDialog()' },
  template: `
    <button dsButton type="button" [dsMenuTrigger]="periodMenu">Период</button>
    <ds-menu #periodMenu [items]="periodItems()" (itemActivated)="period.set($event)">
    </ds-menu>
    <output id="menu-value">{{ periodLabel() }}</output>
    <button id="menu-dialog-open" dsButton tone="secondary" type="button" (click)="openDialog()">
      Диалог
    </button>
    <dialog #dialog>
      <button dsButton type="button" [dsMenuTrigger]="dialogMenu">Период в диалоге</button>
      <ds-menu #dialogMenu [items]="dialogItems()" (itemActivated)="dialogPeriod.set($event)">
      </ds-menu>
      <output id="menu-dialog-value">{{ dialogPeriodLabel() }}</output>
    </dialog>
    <button dsButton type="button" [dsTrigger]="filterPanel">Фильтр</button>
    <ds-panel #filterPanel>
      <ds-form-field label="Формат">
        <ds-select [(value)]="format">
          <span dsSelectItem [value]="'csv'" label="CSV">CSV</span>
          <span dsSelectItem [value]="'xlsx'" label="XLSX">XLSX</span>
        </ds-select>
      </ds-form-field>
      <output id="popup-format">{{ format() }}</output>
    </ds-panel>
    <ds-select id="export-format" aria-label="Формат выгрузки" [options]="formats" />
  `,
})
export class MenuDemo {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly period = signal<string | null>('week');
  readonly format = signal<string | null>(null);
  readonly formats = [{ id: 'csv', label: 'CSV' }] as const;
  readonly periodLabel = computed(
    () => ({ day: 'Сегодня', week: 'За неделю', custom: 'Произвольный' })[this.period() ?? ''] ?? 'Не выбран',
  );
  readonly periodItems = computed<readonly DsMenuItem[]>(() => [
    { id: 'day', label: 'Сегодня', checked: this.period() === 'day' },
    { id: 'week', label: 'За неделю', checked: this.period() === 'week' },
    { id: 'custom', label: 'Произвольный', disabled: true },
  ]);

  readonly dialogPeriod = signal<string | null>(null);
  readonly dialogPeriodLabel = computed(
    () => ({ day: 'Сегодня', month: 'За месяц' })[this.dialogPeriod() ?? ''] ?? 'Не выбран',
  );
  readonly dialogItems = computed<DsMenuItem[]>(() => [
    { id: 'day', label: 'Сегодня', checked: this.dialogPeriod() === 'day' },
    { id: 'month', label: 'За месяц', checked: this.dialogPeriod() === 'month' },
  ]);

  openDialog(): void {
    this.dialog().nativeElement.showModal();
  }

  closeDialog(): void {
    this.dialog().nativeElement.close();
  }
}
