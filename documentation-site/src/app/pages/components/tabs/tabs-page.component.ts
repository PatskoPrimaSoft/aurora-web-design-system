import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AuroraScopeDirective,
  DsTabsComponent,
  DsTabPanelComponent,
  DsFormFieldComponent,
  DsInputDirective,
  DsTabLabelDirective,
  DsIconComponent,
  DsButtonComponent,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { tabsSnippets } from './tabs-page.snippets';

@Component({
  selector: 'aurora-tabs-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    ExampleBlockComponent,
    AuroraScopeDirective,
    DsTabsComponent,
    DsTabPanelComponent,
    DsFormFieldComponent,
    DsInputDirective,
    DsTabLabelDirective,
    DsIconComponent,
    DsButtonComponent,
  ],
  templateUrl: './tabs-page.component.html',
  styleUrl: './tabs-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = tabsSnippets;
  protected readonly periods = [
    { id: 'day', label: 'День' },
    { id: 'week', label: 'Неделя' },
    { id: 'year', label: 'Год', disabled: true },
  ];
  protected readonly period = signal<string | null>('week');

  protected readonly sections = [
    { id: 'details', label: 'Сведения' },
    { id: 'note', label: 'Заметка' },
  ];

  protected readonly folders = [
    {
      id: 'inbox',
      label: 'Входящие',
      icon: 'inbox',
      messages: [
        { id: 1, subject: 'Подтверждён маршрут № 18' },
        { id: 2, subject: 'Сводка за смену' },
      ],
    },
    {
      id: 'alerts',
      label: 'Оповещения',
      icon: 'notifications',
      messages: [{ id: 3, subject: 'Изменено время прибытия' }],
    },
  ];
  protected readonly read = signal<readonly number[]>([]);

  protected unread(messages: readonly { id: number }[]): number {
    return messages.filter((message) => !this.read().includes(message.id)).length;
  }

  protected toggleRead(id: number): void {
    this.read.update((ids) =>
      ids.includes(id) ? ids.filter((readId) => readId !== id) : [...ids, id],
    );
  }
}
