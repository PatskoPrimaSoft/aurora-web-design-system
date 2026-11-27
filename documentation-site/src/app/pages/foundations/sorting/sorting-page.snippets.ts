import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const sortingSnippets = {
  markup: {
    language: 'html',
    code: `<div class="controls">
  <button dsButton tone="secondary" type="button" [dsMenuTrigger]="sortMenu">
    Сортировка: {{ sortLabel() }}
  </button>
  <button dsButton tone="ghost" type="button" (click)="reset()" [disabled]="sort() === defaultSort">
    Сбросить
  </button>
</div>
<ds-menu #sortMenu>
  @for (option of sortOptions; track option.value) {
    <button ds-menu-item [id]="option.value" [checked]="sort() === option.value"
      (click)="sort.set(option.value)">{{ option.label }}</button>
  }
</ds-menu>
<ul class="objects">
  @for (object of sorted(); track object.name) {
    <li>
      <span class="name">{{ object.name }}</span>
      <span class="caption">{{ object.seenLabel }} · {{ object.speed }} км/ч</span>
    </li>
  }
</ul>
<p role="status">Порядок: {{ sortLabel() }}.</p>
`,
  },
  component: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsMenuComponent,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';

type SortKey =
  | 'date-desc'
  | 'date-asc'
  | 'name-asc'
  | 'name-desc'
  | 'speed-desc'
  | 'speed-asc';

interface MonitorObject {
  readonly name: string;
  /** Сколько минут назад поступили координаты. */
  readonly minutesAgo: number;
  readonly seenLabel: string;
  readonly speed: number;
}

@Component({
  selector: 'app-object-list-sorting',
  imports: [DsButtonComponent, DsMenuComponent, DsMenuItemDirective, DsMenuTriggerDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <div class="controls">
      <button dsButton tone="secondary" type="button" [dsMenuTrigger]="sortMenu">
        Сортировка: {{ sortLabel() }}
      </button>
      <button dsButton tone="ghost" type="button" (click)="reset()"
        [disabled]="sort() === defaultSort">Сбросить</button>
    </div>
    <ds-menu #sortMenu>
      @for (option of sortOptions; track option.value) {
        <button ds-menu-item [id]="option.value" [checked]="sort() === option.value"
          (click)="sort.set(option.value)">{{ option.label }}</button>
      }
    </ds-menu>
    <ul class="objects">
      @for (object of sorted(); track object.name) {
        <li>
          <span class="name">{{ object.name }}</span>
          <span class="caption">{{ object.seenLabel }} · {{ object.speed }} км/ч</span>
        </li>
      }
    </ul>
    <p role="status">Порядок: {{ sortLabel() }}.</p>
  \`,
  styles: \`
    .controls {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ds-gap-sm);
    }
    .objects {
      list-style: none;
      margin: var(--ds-gap-md) 0 0;
      padding: 0;
      min-width: 0;
    }
    .objects li {
      display: flex;
      justify-content: space-between;
      gap: var(--ds-gap-md);
      padding: var(--ds-gap-sm) 0;
      border-top: 1px solid var(--ds-border);
    }
    .name {
      font: var(--ds-type-body);
      color: var(--ds-fg);
    }
    .caption {
      font: var(--ds-type-caption);
      color: var(--ds-fg-muted);
      white-space: nowrap;
    }
    p {
      margin: var(--ds-gap-sm) 0 0;
    }
  \`,
})
export class ObjectListSortingComponent {
  readonly sortOptions: ReadonlyArray<{ readonly value: SortKey; readonly label: string }> = [
    { value: 'date-desc', label: 'Дата · Сначала новые' },
    { value: 'date-asc', label: 'Дата · Сначала старые' },
    { value: 'name-asc', label: 'Название · А → Я' },
    { value: 'name-desc', label: 'Название · Я → А' },
    { value: 'speed-desc', label: 'Скорость · Сначала больше' },
    { value: 'speed-asc', label: 'Скорость · Сначала меньше' },
  ];
  readonly defaultSort: SortKey = 'date-desc';
  readonly sort = signal<SortKey>(this.defaultSort);
  readonly sortLabel = computed(
    () => this.sortOptions.find((option) => option.value === this.sort())?.label ?? '',
  );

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

  readonly sorted = computed(() =>
    [...this.objects].sort(this.comparators[this.sort()]),
  );

  reset(): void {
    this.sort.set(this.defaultSort);
  }
}
`,
  },
} satisfies Record<string, CodeSnippet>;
