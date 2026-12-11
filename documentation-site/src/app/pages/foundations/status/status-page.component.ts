import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  DsBadgeComponent,
  DsBannerComponent,
  DsButtonComponent,
  DsFormFieldComponent,
  DsSelectComponent,
  DsToastService,
  type DsBadgeTone,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { statusSnippets } from './status-page.snippets';

@Component({
  selector: 'aurora-status-page',
  imports: [
    RouterLink,
    ArticleLayoutComponent,
    ExampleBlockComponent,
    CodeBlockComponent,
    DsBadgeComponent,
    DsBannerComponent,
    DsButtonComponent,
    DsFormFieldComponent,
    DsSelectComponent,
  ],
  templateUrl: './status-page.component.html',
  styleUrl: './status-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusPageComponent {
  protected readonly toast = inject(DsToastService);
  protected readonly snippets = statusSnippets;
  protected readonly statuses = [
    { tone: 'neutral', label: 'В очереди', description: 'Обработка задачи ещё не началась.' },
    {
      tone: 'info',
      label: 'Маршрут обновлён',
      description: 'В маршрут добавлена остановка в Барановичах.',
    },
    {
      tone: 'success',
      label: 'Отчёт готов',
      description: 'Отчёт по маршруту Минск — Брест доступен для скачивания.',
    },
    {
      tone: 'warning',
      label: 'Топливо заканчивается',
      description: 'Уровень топлива ниже 15 %. Запланируйте заправку.',
    },
    {
      tone: 'danger',
      label: 'Не удалось сохранить',
      description: 'Проверьте соединение и попробуйте снова.',
    },
  ] as const satisfies readonly { tone: DsBadgeTone; label: string; description: string }[];
  protected readonly options = this.statuses.map((status) => ({
    id: status,
    label: status.tone + ' · ' + status.label,
  }));
  protected readonly selected = signal<(typeof this.statuses)[number]>(this.statuses[2]);
  protected readonly settings = inject(SiteSettingsService);
}
