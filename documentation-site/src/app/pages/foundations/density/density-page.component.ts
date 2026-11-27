import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { densitySnippets } from './density-page.snippets';
import {
  AuroraScopeDirective,
  DsFormFieldComponent,
  DsInputDirective,
  DsButtonComponent,
  DsIconComponent,
  DsPrefixDirective,
} from '@primasoftllc/design-system/angular';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';

type SortColumn = 'name' | 'speed';

const objects = [
  { name: 'МАЗ 5440', speed: 62 },
  { name: 'Volvo FH16', speed: 0 },
  { name: 'ГАЗ Next', speed: 41 },
  { name: 'Renault T', speed: 0 },
];

@Component({
  selector: 'aurora-density-page',
  imports: [
    CodeBlockComponent,
    AuroraScopeDirective,
    DsFormFieldComponent,
    DsInputDirective,
    DsButtonComponent,
    DsIconComponent,
    DsPrefixDirective,
    RouterLink,
    ArticleLayoutComponent,
    ExampleBlockComponent,
  ],
  templateUrl: './density-page.component.html',
  styleUrl: './density-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DensityPageComponent {
  protected readonly snippets = densitySnippets;
  protected readonly settings = inject(SiteSettingsService);
  protected readonly samples = [
    { density: 'cozy', label: 'Обычная' },
    { density: 'compact', label: 'Компактная' },
  ] as const;
  protected readonly columns = [
    { key: 'name', label: 'Объект' },
    { key: 'speed', label: 'Скорость, км/ч' },
  ] as const;
  protected readonly query = signal('');
  protected readonly sort = signal<{ column: SortColumn; descending: boolean }>({
    column: 'name',
    descending: false,
  });
  protected readonly visibleObjects = computed(() => {
    const query = this.query().trim().toLowerCase();
    const { column, descending } = this.sort();
    return objects
      .filter(({ name }) => name.toLowerCase().includes(query))
      .sort((a, b) => {
        const order = column === 'name' ? a.name.localeCompare(b.name) : a.speed - b.speed;
        return descending ? -order : order;
      });
  });

  protected sortBy(column: SortColumn): void {
    this.sort.update((current) => ({
      column,
      descending: current.column === column && !current.descending,
    }));
  }

  protected sortDirection(column: SortColumn): 'ascending' | 'descending' | null {
    const sort = this.sort();
    if (sort.column !== column) return null;
    return sort.descending ? 'descending' : 'ascending';
  }
}
