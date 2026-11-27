import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { contentSnippets } from './content-page.snippets';
import {
  AuroraScopeDirective,
  DsTabPanelComponent,
  DsTabsComponent,
} from '@primasoftllc/design-system/angular';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';

@Component({
  selector: 'aurora-content-page',
  imports: [
    CodeBlockComponent,
    DsTabPanelComponent,
    DsTabsComponent,
    AuroraScopeDirective,
    RouterLink,
    ArticleLayoutComponent,
    ExampleBlockComponent,
  ],
  templateUrl: './content-page.component.html',
  styleUrl: './content-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentPageComponent {
  protected readonly situations = [
    {
      id: 'empty',
      label: 'Нет объектов',
      general: 'Нет данных',
      title: 'Объектов пока нет',
      advice: 'Добавьте первый объект, чтобы начать мониторинг.',
    },
    {
      id: 'search',
      label: 'Ничего не найдено',
      general: 'Нет данных',
      title: 'Объекты не найдены',
      advice: 'Измените запрос или сбросьте фильтры.',
    },
    {
      id: 'error',
      label: 'Ошибка',
      general: 'Произошла ошибка',
      title: 'Не удалось загрузить объекты',
      advice: 'Повторите попытку.',
    },
  ];
  protected readonly snippets = contentSnippets;
  protected readonly settings = inject(SiteSettingsService);
}
