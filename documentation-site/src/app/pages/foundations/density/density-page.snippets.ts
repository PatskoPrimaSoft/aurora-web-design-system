import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const densitySnippets = {
  form: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  DsFormFieldComponent,
  DsInputDirective,
  DsButtonComponent,
  AuroraScopeDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-density-example',
  imports: [DsFormFieldComponent, DsInputDirective, DsButtonComponent, AuroraScopeDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <div auroraScope density="compact">
      <form class="field-demo" (submit)="$event.preventDefault()">
        <ds-form-field label="Поиск объекта">
          <input dsInput name="object" />
        </ds-form-field>
        <div><button dsButton type="reset" tone="secondary">Сбросить</button></div>
      </form>
    </div>
  \`,
  styles: \`
    .field-demo {
      display: grid;
      gap: var(--ds-gap-md);
      max-width: 480px;
    }
    .field-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ds-gap-sm);
      margin-bottom: var(--ds-gap-md);
    }
    .field-demo h3,
    .field-demo p {
      margin: 0;
    }
  \`,
})
export class DensityExampleComponent {}
`,
  },
  list: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  AuroraScopeDirective,
  DsButtonComponent,
  DsFormFieldComponent,
  DsIconComponent,
  DsInputDirective,
  DsPrefixDirective,
} from '@primasoftllc/design-system/angular';

type SortColumn = 'name' | 'speed';

@Component({
  selector: 'app-density-list',
  imports: [
    AuroraScopeDirective, DsButtonComponent, DsFormFieldComponent,
    DsIconComponent, DsInputDirective, DsPrefixDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <section auroraScope density="compact" class="object-list">
      <div class="list-header">
        <h3>Объекты</h3>
        <button dsButton type="button" tone="secondary" (click)="query.set('')">Сбросить</button>
      </div>
      <ds-form-field label="Поиск объекта" collapseEmptyMessages>
        <ds-icon dsPrefix name="search"></ds-icon>
        <input dsInput #search placeholder="Название объекта"
          [value]="query()" (input)="query.set(search.value)" />
      </ds-form-field>
      <div class="object-table-frame">
        <table class="object-table" aria-label="Объекты и скорость">
          <thead>
            <tr>
              @for (column of columns; track column.key) {
                @let direction = sortDirection(column.key);
                <th scope="col" [attr.aria-sort]="direction">
                  <button type="button" class="sort-header" (click)="sortBy(column.key)">
                    <span>{{ column.label }}</span>
                    <ds-icon size="xs" [name]="direction === 'ascending' ? 'arrow_upward'
                      : direction === 'descending' ? 'arrow_downward' : 'unfold_more'"></ds-icon>
                  </button>
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (object of visibleObjects(); track object.name) {
              <tr><td>{{ object.name }}</td><td class="object-speed">{{ object.speed }}</td></tr>
            } @empty {
              <tr><td class="table-empty" colspan="2">Объекты не найдены</td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  \`,
  styles: \`
    .object-list {
      display: grid;
      gap: var(--ds-gap-md);
    }
    .list-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: var(--ds-gap-sm);
    }
    .list-header h3 {
      margin: 0;
    }
    .object-table-frame {
      min-width: 0;
      overflow: auto;
      border: var(--ds-border-width) solid var(--ds-border);
      border-radius: var(--ds-radius-lg);
      background: var(--ds-surface);
    }
    .object-table {
      width: 100%;
      table-layout: fixed;
      border-collapse: collapse;
      text-align: start;
    }
    .object-table th {
      padding: 0;
      border-bottom: var(--ds-border-width) solid var(--ds-border);
      background: var(--ds-bg);
      color: var(--ds-fg-muted);
      font: var(--ds-type-body-strong);
    }
    .sort-header {
      display: flex;
      align-items: center;
      gap: var(--ds-gap-xs);
      width: 100%;
      min-height: var(--ds-row-h);
      padding: var(--ds-cell-pad-y) var(--ds-cell-pad-x);
      border: 0;
      border-radius: var(--ds-radius-sm);
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
      transition: var(--ds-transition-control);
    }
    .object-table th:last-child .sort-header {
      justify-content: flex-end;
      text-align: end;
    }
    .sort-header ds-icon {
      flex: none;
      color: var(--ds-fg-subtle);
    }
    .object-table th[aria-sort] .sort-header,
    .object-table th[aria-sort] ds-icon {
      color: var(--ds-brand-text);
    }
    @media (hover: hover) {
      .sort-header:hover {
        background: var(--ds-surface-hover);
      }
    }
    .sort-header:focus-visible {
      outline: var(--ds-focus-width) solid var(--ds-focus-color);
      outline-offset: calc(-1 * var(--ds-focus-width));
    }
    .object-table td {
      box-sizing: border-box;
      height: var(--ds-row-h);
      padding: var(--ds-cell-pad-y) var(--ds-cell-pad-x);
      overflow-wrap: anywhere;
    }
    .object-table tbody tr + tr td {
      border-top: var(--ds-border-width) solid var(--ds-divider);
    }
    .object-speed {
      font: var(--ds-type-mono);
      text-align: end;
    }
    .table-empty {
      color: var(--ds-fg-subtle);
    }
  \`,
})
export class DensityListComponent {
  readonly columns = [
    { key: 'name', label: 'Объект' },
    { key: 'speed', label: 'Скорость, км/ч' },
  ] as const;
  readonly objects = [
    { name: 'МАЗ 5440', speed: 62 },
    { name: 'Volvo FH16', speed: 0 },
    { name: 'ГАЗ Next', speed: 41 },
    { name: 'Renault T', speed: 0 },
  ];
  readonly query = signal('');
  readonly sort = signal<{ column: SortColumn; descending: boolean }>({
    column: 'name', descending: false,
  });

  readonly visibleObjects = computed(() => {
    const query = this.query().trim().toLowerCase();
    const { column, descending } = this.sort();
    return this.objects
      .filter(({ name }) => name.toLowerCase().includes(query))
      .sort((a, b) => {
        const order = column === 'name' ? a.name.localeCompare(b.name) : a.speed - b.speed;
        return descending ? -order : order;
      });
  });

  sortBy(column: SortColumn): void {
    this.sort.update((current) => ({
      column,
      descending: current.column === column && !current.descending,
    }));
  }

  sortDirection(column: SortColumn): 'ascending' | 'descending' | null {
    const sort = this.sort();
    if (sort.column !== column) return null;
    return sort.descending ? 'descending' : 'ascending';
  }
}
`,
  },
} satisfies Record<string, CodeSnippet>;
