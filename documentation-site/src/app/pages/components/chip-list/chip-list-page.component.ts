import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AuroraScopeDirective,
  DsChipListComponent,
  DsButtonComponent,
  type DsChipListItem,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { chipListSnippets } from './chip-list-page.snippets';

@Component({
  selector: 'aurora-chip-list-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    ExampleBlockComponent,
    AuroraScopeDirective,
    DsChipListComponent,
    DsButtonComponent,
  ],
  templateUrl: './chip-list-page.component.html',
  styleUrl: './chip-list-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipListPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = chipListSnippets;
  protected readonly cities = [
    { id: 'msq', label: 'Минск' },
    { id: 'bqt', label: 'Брест' },
    { id: 'vtb', label: 'Витебск' },
    { id: 'mvo', label: 'Могилёв' },
    { id: 'gme', label: 'Гомель' },
  ];
  protected readonly initial: readonly DsChipListItem[] = [
    { id: 1, label: 'Диспетчеры' },
    { id: 2, label: 'Служба эксплуатации' },
    { id: 3, label: 'Региональные координаторы' },
  ];
  protected readonly recipients = signal(this.initial);
}
