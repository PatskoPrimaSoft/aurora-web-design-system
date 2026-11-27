import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const objectPickerSnippet = {
  language: 'typescript',
  code: `import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import {
  DsButtonComponent,
  DsCheckboxComponent,
  DsFormFieldComponent,
  DsIconComponent,
  DsInputDirective,
  DsPanelComponent,
  DsPrefixDirective,
  DsSuffixDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-object-picker',
  imports: [
    DsButtonComponent,
    DsCheckboxComponent,
    DsFormFieldComponent,
    DsIconComponent,
    DsInputDirective,
    DsPanelComponent,
    DsPrefixDirective,
    DsSuffixDirective,
  ],
  template: \`
    <ds-form-field class="object-picker-field" label="Объекты" collapseEmptyMessages>
      <input dsInput
        #anchor
        readonly
        role="combobox"
        aria-haspopup="dialog"
        [attr.aria-expanded]="panel.open()"
        [attr.aria-controls]="panel.actualId()"
        placeholder="Выберите объекты"
        [value]="summary()"
        [attr.title]="summary() || null"
        (click)="open(panel, anchor)"
        (keydown)="open(panel, anchor, $event)" />
      <button dsSuffix
        dsButton
        type="button"
        tone="ghost"
        size="sm"
        icon="expand_more"
        tabindex="-1"
        aria-label="Открыть выбор объектов"
        (click)="open(panel, anchor)"></button>
    </ds-form-field>
    <ds-panel class="object-picker-panel"
      #panel
      role="dialog"
      aria-label="Выбор объектов"
      [maxHeight]="panelHeight"
      [style.height.px]="panelHeight"
      (opened)="list.scrollTop = 0; search.focus({ preventScroll: true })"
      (closed)="discardDraft()">
      <div class="object-picker-search">
        <ds-checkbox aria-label="Выбрать все найденные"
          [checked]="allVisibleChecked()"
          [indeterminate]="someVisibleChecked()"
          [disabled]="visibleObjects().length === 0"
          (checkedChange)="toggleVisible($event)"></ds-checkbox>
        <ds-form-field collapseEmptyLabel collapseEmptyMessages>
          <ds-icon dsPrefix name="search"></ds-icon>
          <input dsInput
            #search
            inputmode="search"
            autocomplete="off"
            aria-label="Поиск объектов"
            placeholder="Поиск по названию"
            [value]="query()"
            (input)="filter(search.value, list)" />
          @if (query()) {
            <button dsSuffix
              dsButton
              type="button"
              tone="ghost"
              size="sm"
              icon="close"
              aria-label="Очистить поиск"
              (click)="filter('', list); search.focus({ preventScroll: true })"></button>
          }
        </ds-form-field>
      </div>
      <div class="object-picker-list" #list role="group" aria-label="Найденные объекты">
        @for (object of visibleObjects(); track object.id) {
          <ds-checkbox [label]="object.label"
            [checked]="draft().has(object.id)"
            (checkedChange)="toggleObject(object.id, $event)"></ds-checkbox>
        } @empty {
          <p role="status">Объекты не найдены.</p>
        }
      </div>
      <div class="object-picker-actions">
        <button dsButton type="button" tone="ghost" (click)="panel.close()">Отмена</button>
        <button dsButton type="button" (click)="apply(panel)">Применить</button>
      </div>
    </ds-panel>
  \`,
  styles: \`
    .object-picker-field {
      max-width: 420px;
    }

    .object-picker-field input {
      cursor: pointer;
      text-overflow: ellipsis;
    }

    .object-picker-panel {
      width: min(420px, calc(100vw - 16px));
    }

    .object-picker-panel:popover-open {
      display: flex;
      flex-direction: column;
    }

    .object-picker-search {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: center;
      gap: var(--ds-gap-sm);
      flex: none;
      padding: 0 var(--ds-gap-xs) var(--ds-gap-sm);
      border-bottom: var(--ds-border-width) solid var(--ds-divider);
    }

    .object-picker-list {
      display: grid;
      align-content: start;
      flex: 1 1 auto;
      min-height: 0;
      overflow: auto;
      overscroll-behavior: contain;
      padding: var(--ds-gap-xs);
      scroll-padding-block: var(--ds-gap-xs);
    }

    .object-picker-list p {
      margin: var(--ds-gap-sm) 0;
      color: var(--ds-fg-muted);
    }

    .object-picker-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: var(--ds-gap-sm);
      flex: none;
      padding: var(--ds-gap-sm) var(--ds-gap-xs) 0;
      border-top: var(--ds-border-width) solid var(--ds-divider);
    }
  \`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ObjectPickerExampleComponent {
  protected readonly panelHeight = 360;
  private readonly objects = [
    'МАЗ 5440',
    'МАЗ 6430',
    'МАЗ 6501',
    'МАЗ 6312',
    'МАЗ 5340',
    'МАЗ 5550',
    'Volvo FH16',
    'Volvo FM',
    'Scania R450',
    'Scania P360',
    'MAN TGX',
    'MAN TGS',
    'DAF XF',
    'DAF CF',
    'Renault T',
    'Renault K',
    'ГАЗ Next',
    'ГАЗ Соболь',
    'КАМАЗ 5490',
    'КАМАЗ 65115',
    'Урал Next',
    'IVECO Stralis',
    'Isuzu NPR',
    'Ford Transit',
  ].map((label, index) => ({ id: 'vehicle-' + (index + 1), label }));

  // The form stores applied IDs. The read-only input displays a summary.
  protected readonly selection = new FormControl<string[]>([], { nonNullable: true });
  private readonly applied = toSignal(this.selection.valueChanges, {
    initialValue: this.selection.value,
  });
  protected readonly summary = computed(() => {
    const ids = this.applied();
    const first = this.objects.find(({ id }) => id === ids[0])?.label ?? '';
    return ids.length > 1 ? first + ' и ещё ' + (ids.length - 1) : first;
  });
  protected readonly query = signal('');
  protected readonly draft = signal<ReadonlySet<string>>(new Set());
  protected readonly visibleObjects = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.objects.filter(({ label }) => label.toLowerCase().includes(query));
  });
  private readonly visibleCount = computed(
    () => this.visibleObjects().filter(({ id }) => this.draft().has(id)).length,
  );
  protected readonly allVisibleChecked = computed(
    () => this.visibleCount() > 0 && this.visibleCount() === this.visibleObjects().length,
  );
  protected readonly someVisibleChecked = computed(
    () => this.visibleCount() > 0 && !this.allVisibleChecked(),
  );

  protected open(panel: DsPanelComponent, anchor: HTMLInputElement, event?: KeyboardEvent): void {
    if (event) {
      if (!['Enter', ' ', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
    }
    if (panel.isOpen()) return;
    this.draft.set(new Set(this.selection.value));
    this.query.set('');
    panel.openAt(anchor);
  }

  protected filter(query: string, list: HTMLElement): void {
    this.query.set(query);
    list.scrollTop = 0;
  }

  protected toggleObject(id: string, checked: boolean): void {
    const next = new Set(this.draft());
    if (checked) next.add(id);
    else next.delete(id);
    this.draft.set(next);
  }

  protected toggleVisible(checked: boolean): void {
    const next = new Set(this.draft());
    for (const { id } of this.visibleObjects()) {
      if (checked) next.add(id);
      else next.delete(id);
    }
    this.draft.set(next);
  }

  protected apply(panel: DsPanelComponent): void {
    const selected = this.objects.filter(({ id }) => this.draft().has(id)).map(({ id }) => id);
    this.selection.setValue(selected);
    this.selection.markAsDirty();
    panel.close();
  }

  protected discardDraft(): void {
    this.draft.set(new Set());
    this.query.set('');
    this.selection.markAsTouched();
  }
}
`,
} satisfies CodeSnippet;
