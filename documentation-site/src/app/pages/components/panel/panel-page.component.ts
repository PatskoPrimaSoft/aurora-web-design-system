import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AuroraScopeDirective,
  DsButtonComponent,
  DsCheckboxComponent,
  DsPanelComponent,
  DsTriggerDirective,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { panelSnippets } from './panel-page.snippets';

@Component({
  selector: 'aurora-panel-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    ExampleBlockComponent,
    AuroraScopeDirective,
    DsButtonComponent,
    DsCheckboxComponent,
    DsPanelComponent,
    DsTriggerDirective,
  ],
  templateUrl: './panel-page.component.html',
  styleUrl: './panel-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PanelPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = panelSnippets;

  protected readonly draft = signal<string[]>([]);
  protected readonly applied = signal('Фильтр не применялся.');

  protected readonly demoFilters = ['Активные', 'Архивные', 'С ошибками'];

  protected toggleDraft(filter: string, checked: boolean): void {
    const next = checked
      ? [...this.draft(), filter]
      : this.draft().filter((name) => name !== filter);
    this.draft.set(next);
  }

  protected applyDraft(): void {
    this.applied.set(
      this.draft().length > 0 ? `Применено: ${this.draft().join(', ')}.` : 'Фильтры сброшены.',
    );
  }
}
