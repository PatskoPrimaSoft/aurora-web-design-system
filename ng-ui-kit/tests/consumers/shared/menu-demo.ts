import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import {
  DsButtonComponent,
  DsMenuComponent,
  DsMenuDividerDirective,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'menu-demo',
  imports: [DsButtonComponent, DsMenuComponent, DsMenuDividerDirective, DsMenuItemDirective, DsMenuTriggerDirective],
  // Приложение-диалог слушает Escape на document: меню внутри диалога обязано
  // забрать первое нажатие себе и не пустить событие до этого слушателя.
  host: { '(document:keydown.escape)': 'closeDialog()' },
  template: `
    <button dsButton type="button" [dsMenuTrigger]="periodMenu">Период</button>
    <ds-menu #periodMenu>
      <button dsMenuItem type="button" [checked]="period() === 'day'" (click)="period.set('day')">Сегодня</button>
      <button dsMenuItem type="button" [checked]="period() === 'week'" (click)="period.set('week')">За неделю</button>
      <div dsMenuDivider></div>
      <button dsMenuItem type="button" [checked]="period() === 'custom'" disabled>Произвольный</button>
    </ds-menu>
    <output id="menu-value">{{ periodLabel() }}</output>
    <button id="menu-dialog-open" dsButton tone="secondary" type="button" (click)="openDialog()">
      Диалог
    </button>
    <dialog #dialog>
      <button dsButton type="button" [dsMenuTrigger]="dialogMenu">Период в диалоге</button>
      <ds-menu #dialogMenu>
        <button dsMenuItem type="button" [checked]="dialogPeriod() === 'day'" (click)="dialogPeriod.set('day')">
          Сегодня
        </button>
        <button dsMenuItem type="button" [checked]="dialogPeriod() === 'month'" (click)="dialogPeriod.set('month')">
          За месяц
        </button>
      </ds-menu>
      <output id="menu-dialog-value">{{ dialogPeriodLabel() }}</output>
    </dialog>
  `,
})
export class MenuDemo {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly period = signal<string | null>('week');
  readonly periodLabel = computed(
    () => ({ day: 'Сегодня', week: 'За неделю', custom: 'Произвольный' })[this.period() ?? ''] ?? 'Не выбран',
  );
  readonly dialogPeriod = signal<string | null>(null);
  readonly dialogPeriodLabel = computed(
    () => ({ day: 'Сегодня', month: 'За месяц' })[this.dialogPeriod() ?? ''] ?? 'Не выбран',
  );

  openDialog(): void {
    this.dialog().nativeElement.showModal();
  }

  closeDialog(): void {
    this.dialog().nativeElement.close();
  }
}
