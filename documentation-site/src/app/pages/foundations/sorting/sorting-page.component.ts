import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  DsButtonComponent,
  DsMenuComponent,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { sortingSnippets } from './sorting-page.snippets';

type SortKey = 'date-desc' | 'date-asc' | 'name-asc' | 'name-desc' | 'speed-desc' | 'speed-asc';

interface MonitorObject {
  readonly name: string;
  /** Сколько минут назад поступили координаты. */
  readonly minutesAgo: number;
  readonly seenLabel: string;
  readonly speed: number;
}

@Component({
  selector: 'aurora-sorting-page',
  imports: [
    RouterLink,
    ArticleLayoutComponent,
    CodeBlockComponent,
    ExampleBlockComponent,
    DsButtonComponent,
    DsMenuComponent,
    DsMenuItemDirective,
    DsMenuTriggerDirective,
  ],
  templateUrl: './sorting-page.component.html',
  styleUrl: './sorting-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SortingPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = sortingSnippets;

  protected readonly sortOptions: ReadonlyArray<{
    readonly value: SortKey;
    readonly label: string;
  }> = [
    { value: 'date-desc', label: 'Дата · Сначала новые' },
    { value: 'date-asc', label: 'Дата · Сначала старые' },
    { value: 'name-asc', label: 'Название · А → Я' },
    { value: 'name-desc', label: 'Название · Я → А' },
    { value: 'speed-desc', label: 'Скорость · Сначала больше' },
    { value: 'speed-asc', label: 'Скорость · Сначала меньше' },
  ];
  protected readonly defaultSort: SortKey = 'date-desc';
  protected readonly sort = signal<SortKey>(this.defaultSort);
  protected readonly sortLabel = computed(
    () => this.sortOptions.find((option) => option.value === this.sort())?.label ?? '',
  );

  // Полностью загруженный список: сортировка выполняется в браузере.
  private readonly objects: readonly MonitorObject[] = [
    { name: 'Самосвал-3', minutesAgo: 2, seenLabel: 'Координаты 2 мин назад', speed: 54 },
    { name: 'Грейдер-5', minutesAgo: 26, seenLabel: 'Координаты 26 мин назад', speed: 0 },
    { name: 'Бензовоз-2', minutesAgo: 9, seenLabel: 'Координаты 9 мин назад', speed: 61 },
    { name: 'Кран-12', minutesAgo: 41, seenLabel: 'Координаты 41 мин назад', speed: 0 },
    { name: 'Трактор-8', minutesAgo: 17, seenLabel: 'Координаты 17 мин назад', speed: 23 },
  ];

  private readonly comparators: Record<SortKey, (a: MonitorObject, b: MonitorObject) => number> = {
    'date-desc': (a, b) => a.minutesAgo - b.minutesAgo,
    'date-asc': (a, b) => b.minutesAgo - a.minutesAgo,
    'name-asc': (a, b) => a.name.localeCompare(b.name, 'ru'),
    'name-desc': (a, b) => b.name.localeCompare(a.name, 'ru'),
    'speed-desc': (a, b) => b.speed - a.speed,
    'speed-asc': (a, b) => a.speed - b.speed,
  };

  protected readonly sorted = computed(() => [...this.objects].sort(this.comparators[this.sort()]));

  protected reset(): void {
    this.sort.set(this.defaultSort);
  }
}
