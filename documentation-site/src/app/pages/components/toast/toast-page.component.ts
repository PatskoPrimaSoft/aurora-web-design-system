import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AuroraScopeDirective,
  DsButtonComponent,
  DsFormFieldComponent,
  DsInputDirective,
  DsSelectComponent,
  DsToastService,
  type DsToastTone,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { toastSnippets } from './toast-page.snippets';

@Component({
  selector: 'aurora-toast-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    ExampleBlockComponent,
    AuroraScopeDirective,
    DsButtonComponent,
    DsFormFieldComponent,
    DsInputDirective,
    DsSelectComponent,
  ],
  templateUrl: './toast-page.component.html',
  styleUrl: './toast-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = toastSnippets;
  protected readonly toast = inject(DsToastService);
  protected readonly tone = signal<DsToastTone>('info');
  protected readonly tones = (['info', 'success', 'warning', 'danger'] as const).map((id) => ({
    id,
    label: id,
  }));

  protected sendBatch(): void {
    const layout = { maxVisible: 3, position: { vertical: 'top', horizontal: 'right' } } as const;
    this.toast.show('Маршрут сохранён.', { ...layout, tone: 'success' });
    this.toast.show('В отчёте есть пропуски.', { ...layout, tone: 'warning' });
    this.toast.show('Не удалось обновить расписание.', { ...layout, tone: 'danger' });
  }
}
