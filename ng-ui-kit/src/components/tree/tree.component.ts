import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { DsLocaleService } from '../../locale/locale.service';
import { DsIconComponent } from '../icon/icon.component';
import { DsTreeNodeDirective, type DsTreeKey, type DsTreeNode } from './tree-node.directive';
import { TreeController, type TreeRow } from './tree.controller';

const interactive =
  'button, a[href], input, select, textarea, label, summary, [contenteditable], ' +
  '[tabindex], [role="button"], [role="checkbox"], [role="switch"], [role="link"]';

@Component({
  selector: 'ds-tree',
  imports: [NgTemplateOutlet, DsIconComponent],
  templateUrl: './tree.component.html',
  styleUrl: './tree.component.css',
  host: {
    '[attr.role]': 'tree.visible().length ? "tree" : null',
    '[attr.aria-label]': 'tree.visible().length ? ariaLabel()?.trim() || labels().label : null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsTreeComponent<T = DsTreeNode, K extends DsTreeKey = DsTreeKey> {
  readonly nodes = input.required<readonly T[]>();
  readonly expandable = input(true, { transform: booleanAttribute });
  readonly expandedKeys = model<ReadonlySet<K>>(new Set<K>());
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly keyAccessor = input<(node: T) => K>();
  readonly childrenAccessor = input<(node: T) => readonly T[] | null | undefined>();
  readonly labelAccessor = input<(node: T) => string>();
  readonly disabledAccessor = input<(node: T) => boolean>();
  readonly nodeClick = output<T>();

  protected readonly tree = new TreeController<T, K>(this);
  protected readonly content = contentChild<DsTreeNodeDirective<T>>(DsTreeNodeDirective, {
    descendants: false,
  });
  private readonly translations = inject(DsLocaleService).translations;
  protected readonly labels = computed(() => this.translations().tree);
  private readonly items = viewChildren<ElementRef<HTMLElement>>('item');
  // Сохраняем путь по ключам, чтобы не удерживать старые данные после обновления.
  private readonly focusPath = signal<readonly K[]>([]);
  protected readonly tabIndex = computed(() => {
    const rows = this.tree.visible();
    for (const key of this.focusPath()) {
      const index = rows.findIndex((row) => row.key === key && !row.disabled);
      if (index >= 0) return index;
    }
    return rows.findIndex((row) => !row.disabled);
  });

  private focusTarget?: HTMLElement;

  constructor() {
    afterRenderEffect(() => {
      const current = this.items()[this.tabIndex()]?.nativeElement;
      const target = this.focusTarget;
      if (!target) return;

      // Строка могла исчезнуть при сворачивании или остаться в DOM, но стать недоступной.
      const { activeElement, body } = target.ownerDocument;
      if (!target.isConnected) {
        this.focusTarget = undefined;
        if (activeElement === body) current?.focus();
      } else if (activeElement === target && current && !current.contains(target)) {
        current.focus();
      }
    });
  }

  expand(key: K): void {
    this.tree.expand(key);
  }
  collapse(key: K): void {
    this.tree.collapse(key);
  }
  toggle(key: K): void {
    this.tree.toggle(key);
  }
  expandAll(): void {
    this.tree.expandAll();
  }
  collapseAll(): void {
    this.tree.collapseAll();
  }
  isExpanded(key: K): boolean {
    return this.tree.isExpanded(key);
  }

  protected remember(row: TreeRow<T, K>, event: FocusEvent): void {
    const path: K[] = [];
    for (let item: TreeRow<T, K> | undefined = row; item; item = item.parent) path.push(item.key);
    this.focusPath.set(path);
    this.focusTarget = event.target as HTMLElement;
  }

  protected activate(event: MouseEvent, row: TreeRow<T, K>): void {
    if (row.disabled || event.defaultPrevented) return;
    const item = event.currentTarget as HTMLElement;
    const control = (event.target as Element).closest(interactive);
    if (control && control !== item) return;
    item.focus({ preventScroll: true });
    this.nodeClick.emit(row.node);
  }

  protected navigate(event: KeyboardEvent, row: TreeRow<T, K>, index: number): void {
    if (
      row.disabled ||
      event.target !== event.currentTarget ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const rows = this.tree.visible();
    let next = index;
    let step = 0;
    switch (event.key) {
      case 'ArrowDown':
        step = 1;
        break;
      case 'ArrowUp':
        step = -1;
        break;
      case 'Home':
        next = -1;
        step = 1;
        break;
      case 'End':
        next = rows.length;
        step = -1;
        break;
      case 'ArrowRight':
        if (!row.children.length) break;
        if (!this.isExpanded(row.key)) this.expand(row.key);
        else next = rows.indexOf(row.children.find((child) => !child.disabled) ?? row);
        break;
      case 'ArrowLeft':
        if (this.expandable() && this.isExpanded(row.key)) this.collapse(row.key);
        else if (row.parent && !row.parent.disabled) next = rows.indexOf(row.parent);
        break;
      case 'Enter':
      case ' ':
        if (!event.repeat) this.nodeClick.emit(row.node);
        break;
      default:
        return;
    }
    event.preventDefault();
    if (step) {
      do {
        next += step;
      } while (rows[next]?.disabled);
    }
    if (next !== index) this.items()[next]?.nativeElement.focus();
  }
}
