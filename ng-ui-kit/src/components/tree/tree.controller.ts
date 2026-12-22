import { computed, effect, type Signal, type WritableSignal } from '@angular/core';
import type { DsTreeKey, DsTreeNode } from './tree-node.directive';

interface TreeSource<T, K extends DsTreeKey> {
  nodes: Signal<readonly T[]>;
  expandable: Signal<boolean>;
  expandedKeys: WritableSignal<ReadonlySet<K>>;
  keyAccessor: Signal<((node: T) => K) | undefined>;
  childrenAccessor: Signal<((node: T) => readonly T[] | null | undefined) | undefined>;
  labelAccessor: Signal<((node: T) => string) | undefined>;
  disabledAccessor: Signal<((node: T) => boolean) | undefined>;
}

export interface TreeRow<T, K extends DsTreeKey> {
  key: K;
  node: T;
  label: string;
  disabled: boolean;
  level: number;
  position: number;
  siblings: number;
  parent?: TreeRow<T, K>;
  children: TreeRow<T, K>[];
}

/** Индекс зависит от данных, но не от раскрытия. Объекты приложения остаются исходными. */
export class TreeController<T, K extends DsTreeKey> {
  private readonly index = computed(() => {
    const byKey = new Map<K, TreeRow<T, K>>();
    const keyOf = this.source.keyAccessor();
    const labelOf = this.source.labelAccessor();
    const disabledOf = this.source.disabledAccessor();
    const childrenOf = this.source.childrenAccessor();

    const visit = (nodes: readonly T[], parent?: TreeRow<T, K>): TreeRow<T, K>[] =>
      nodes.map((node, i) => {
        const standard = node as Partial<DsTreeNode>;
        const key = keyOf ? keyOf(node) : (standard.id as K);
        if ((typeof key !== 'string' && typeof key !== 'number') || byKey.has(key)) {
          throw new Error(`ds-tree: expected a unique string or number key, got ${String(key)}`);
        }
        const row: TreeRow<T, K> = {
          key,
          node,
          parent,
          label: labelOf ? labelOf(node) : (standard.label ?? String(key)),
          disabled: disabledOf ? disabledOf(node) : !!standard.disabled,
          level: parent ? parent.level + 1 : 0,
          position: i + 1,
          siblings: nodes.length,
          children: [],
        };
        byKey.set(key, row);
        const children = childrenOf
          ? childrenOf(node)
          : (standard.children as readonly T[] | undefined);
        if (children?.length) row.children = visit(children, row);
        return row;
      });

    return { roots: visit(this.source.nodes()), byKey };
  });

  readonly visible = computed(() => {
    const rows: TreeRow<T, K>[] = [];
    const visit = (row: TreeRow<T, K>) => {
      rows.push(row);
      if (this.open(row)) row.children.forEach(visit);
    };
    this.index().roots.forEach(visit);
    return rows;
  });

  constructor(private readonly source: TreeSource<T, K>) {
    // Внешний набор может прийти до первой загрузки данных.
    let loaded = false;
    effect(() => {
      const { byKey } = this.index();
      if (!loaded && !byKey.size) return;
      loaded = true;
      const keys = source.expandedKeys();
      let valid: Set<K> | undefined;
      for (const key of keys) {
        // Удаление родителя из внешнего набора также закрывает всю ветку.
        if (!this.hasOpenPath(byKey.get(key), keys)) {
          (valid ??= new Set(keys)).delete(key);
        }
      }
      if (valid) source.expandedKeys.set(valid);
    });
  }

  private hasOpenPath(row: TreeRow<T, K> | undefined, keys: ReadonlySet<K>): boolean {
    if (!row?.children.length) return false;
    for (let item: TreeRow<T, K> | undefined = row; item; item = item.parent) {
      if (item.disabled || !keys.has(item.key)) return false;
    }
    return true;
  }

  open(row: TreeRow<T, K>): boolean {
    return (
      !!row.children.length &&
      (!this.source.expandable() || (!row.disabled && this.source.expandedKeys().has(row.key)))
    );
  }

  isExpanded(key: K): boolean {
    const row = this.index().byKey.get(key);
    return !!row && this.open(row);
  }

  expand(key: K): void {
    if (!this.source.expandable()) return;
    let row = this.index().byKey.get(key);
    if (!row) return;
    const keys = new Set(this.source.expandedKeys());
    // Для листа раскрывается только путь до него. Заблокированный предок прерывает операцию.
    for (; row; row = row.parent) {
      if (row.disabled) return;
      if (row.children.length) keys.add(row.key);
    }
    if (keys.size !== this.source.expandedKeys().size) this.source.expandedKeys.set(keys);
  }

  collapse(key: K): void {
    const row = this.index().byKey.get(key);
    if (!this.source.expandable() || !row?.children.length || row.disabled) return;
    const keys = new Set(this.source.expandedKeys());
    const close = (item: TreeRow<T, K>) => {
      keys.delete(item.key);
      item.children.forEach(close);
    };
    close(row);
    if (keys.size !== this.source.expandedKeys().size) this.source.expandedKeys.set(keys);
  }

  toggle(key: K): void {
    const row = this.index().byKey.get(key);
    if (!row?.children.length) return;
    if (this.open(row)) this.collapse(key);
    else this.expand(key);
  }

  expandAll(): void {
    if (!this.source.expandable()) return;
    const keys = new Set<K>();
    const visit = (row: TreeRow<T, K>) => {
      if (!row.children.length || row.disabled) return;
      keys.add(row.key);
      row.children.forEach(visit);
    };
    this.index().roots.forEach(visit);
    const current = this.source.expandedKeys();
    if (keys.size !== current.size || [...keys].some((key) => !current.has(key))) {
      this.source.expandedKeys.set(keys);
    }
  }

  collapseAll(): void {
    if (this.source.expandable() && this.source.expandedKeys().size) {
      this.source.expandedKeys.set(new Set<K>());
    }
  }
}
