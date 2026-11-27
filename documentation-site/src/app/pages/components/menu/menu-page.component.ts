import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  AuroraScopeDirective,
  DsButtonComponent,
  DsIconComponent,
  DsMenuComponent,
  DsMenuItem,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { menuSnippets } from './menu-page.snippets';

interface PeriodOption {
  readonly id: string;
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
    DsIconComponent,
    DsMenuComponent,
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

  protected readonly action = signal('Действий пока не было.');

  protected readonly periodOptions: PeriodOption[] = [
    { id: 'day', label: 'Сегодня' },
    { id: 'week', label: 'За неделю' },
    { id: 'month', label: 'За месяц' },
  ];
  protected readonly period = signal<string | null>('week');
  protected readonly periodItems = computed<DsMenuItem[]>(() =>
    this.periodOptions.map((option) => ({
      id: option.id,
      label: option.label,
      checked: this.period() === option.id,
    })),
  );
  protected readonly periodName = computed(
    () => this.periodOptions.find((option) => option.id === this.period())?.label ?? 'Не выбран',
  );

  protected readonly exportFormats: PeriodOption[] = [
    { id: 'csv', label: 'Значения для таблиц' },
    { id: 'xlsx', label: 'Отчёт XLSX' },
    { id: 'pdf', label: 'Печатная форма PDF' },
  ];
  protected readonly disabledFormats = signal<ReadonlySet<string>>(new Set(['xlsx', 'pdf']));
  protected readonly exportNote = signal('Экспорт не запускался.');
  protected readonly exportItems = computed<DsMenuItem[]>(() =>
    this.exportFormats.map((format) => ({
      id: format.id,
      label: format.label,
      disabled: this.disabledFormats().has(format.id),
    })),
  );
  protected readonly monthItems = computed<DsMenuItem[]>(() =>
    this.months.map((option) => ({
      id: option.id,
      label: option.label,
      checked: this.month() === option.id,
    })),
  );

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
  ].map((label, index) => ({ id: `m-${index + 1}`, label }));
  protected readonly month = signal<string | null>(null);
  protected readonly monthName = computed(
    () => this.months.find((option) => option.id === this.month())?.label ?? 'Не выбран',
  );

  protected isFormatDisabled(format: PeriodOption): boolean {
    return this.disabledFormats().has(format.id);
  }

  protected runAction(label: string): void {
    this.action.set(`${label} — действие выполнено.`);
  }

  protected runExport(id: string): void {
    const format = this.exportFormats.find((option) => option.id === id);
    if (!format || this.disabledFormats().has(id)) return;
    this.exportNote.set(`${format.label} — экспорт запущен.`);
  }
}
