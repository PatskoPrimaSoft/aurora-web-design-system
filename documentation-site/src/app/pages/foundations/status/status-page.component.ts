import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  DsBadgeComponent,
  DsBannerComponent,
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
  ],
  templateUrl: './status-page.component.html',
  styleUrl: './status-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusPageComponent {
  protected readonly snippets = statusSnippets;
  protected readonly statuses = [
    { tone: 'neutral', label: 'В очереди' },
    { tone: 'info', label: 'Маршрут обновлён' },
    { tone: 'success', label: 'Отчёт готов' },
    { tone: 'warning', label: 'Топливо заканчивается' },
    { tone: 'danger', label: 'Не удалось сохранить' },
  ] as const satisfies readonly { tone: DsBadgeTone; label: string }[];
  protected readonly settings = inject(SiteSettingsService);
}
