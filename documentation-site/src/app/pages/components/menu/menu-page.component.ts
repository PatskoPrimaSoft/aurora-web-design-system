import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  AuroraScopeDirective,
  DsButtonComponent,
  DsMenuComponent,
  DsMenuDividerDirective,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { menuSnippets } from './menu-page.snippets';

interface PeriodOption {
  readonly value: string;
  readonly label: string;
}

@Component({
  selector: 'aurora-menu-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    ExampleBlockComponent,
    AuroraScopeDirective,
    DsButtonComponent,
    DsMenuComponent,
    DsMenuDividerDirective,
    DsMenuItemDirective,
    DsMenuTriggerDirective,
  ],
  templateUrl: './menu-page.component.html',
  styleUrl: './menu-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = menuSnippets;

  protected readonly periodOptions: PeriodOption[] = [
    { value: 'day', label: 'Сегодня' },
    { value: 'week', label: 'За неделю' },
    { value: 'month', label: 'За месяц' },
  ];
  protected readonly period = signal<string | null>('week');
  protected readonly periodName = computed(
    () => this.periodOptions.find((option) => option.value === this.period())?.label ?? 'Не выбран',
  );

  protected readonly action = signal('Действий пока не было.');

  protected readonly exportFormats: PeriodOption[] = [
    { value: 'csv', label: 'Значения для таблиц' },
    { value: 'xlsx', label: 'Отчёт XLSX' },
    { value: 'pdf', label: 'Печатная форма PDF' },
  ];
  protected readonly disabledFormats = signal<ReadonlySet<string>>(new Set(['xlsx', 'pdf']));
  protected readonly exportNote = signal('Экспорт не запускался.');

  protected readonly months: PeriodOption[] = [
    'Январь',
    'Февраль',
    'Март',
    'Апрель',
    'Май',
    'Июнь',
    'Июль',
    'Август',
    'Сентябрь',
    'Октябрь',
    'Ноябрь',
    'Декабрь',
  ].map((label, index) => ({ value: `m-${index + 1}`, label }));
  protected readonly month = signal<string | null>(null);
  protected readonly monthName = computed(
    () => this.months.find((option) => option.value === this.month())?.label ?? 'Не выбран',
  );

  protected isFormatDisabled(value: string): boolean {
    return this.disabledFormats().has(value);
  }

  protected runAction(action: string): void {
    this.action.set(action + ' — действие выполнено.');
  }

  protected runExport(value: string): void {
    if (this.isFormatDisabled(value)) {
      this.exportNote.set('Формат недоступен для вашей роли.');
      return;
    }
    const label = this.exportFormats.find((format) => format.value === value)?.label ?? value;
    this.exportNote.set(label + ' — экспорт запущен.');
  }
}
