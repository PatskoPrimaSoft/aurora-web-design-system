import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideDsLocale } from '../../locale/locale.service';
import { DsCheckboxComponent } from '../checkbox/checkbox.component';
import { DsSwitchComponent } from '../switch/switch.component';
import { DsTreeNodeDirective, type DsTreeNode } from './tree-node.directive';
import { DsTreeComponent } from './tree.component';

const data = (): DsTreeNode[] => [
  {
    id: 1,
    label: 'Fleet',
    children: [
      { id: 2, label: 'Trucks', children: [{ id: 3, label: 'MAZ' }] },
      { id: 4, label: 'Cars', children: [{ id: 5, label: 'Volvo' }] },
    ],
  },
  { id: 6, label: 'Unavailable', disabled: true, children: [{ id: 7, label: 'Hidden' }] },
  { id: 8, label: 'Staff', children: [] },
];

@Component({
  imports: [DsTreeComponent],
  template: `
    <ds-tree
      aria-label="Transport"
      [nodes]="nodes()"
      [expandable]="expandable()"
      [(expandedKeys)]="keys"
      (expandedKeysChange)="changes.push($event)"
      (nodeClick)="clicks.push($event)"
    />
  `,
})
class Host {
  readonly nodes = signal(data());
  readonly expandable = signal(true);
  readonly keys = signal<ReadonlySet<number>>(new Set());
  readonly changes: ReadonlySet<number>[] = [];
  readonly clicks: DsTreeNode[] = [];
  readonly tree = viewChild.required(DsTreeComponent<DsTreeNode, number>);
}

describe('DsTree', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let tree: DsTreeComponent<DsTreeNode, number>;
  const items = () =>
    Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('[role=treeitem]'));
  const labels = () => items().map((item) => item.getAttribute('aria-label'));
  function press(key: string) {
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
    tree = host.tree();
  });

  it('separates chevrons from row activation and emits the original object', () => {
    expect(labels()).toEqual(['Fleet', 'Unavailable', 'Staff']);
    const first = items()[0];
    first.click();
    expect(host.clicks[0]).toBe(host.nodes()[0]);
    expect(host.keys().size).toBe(0);
    const toggle = first.querySelector('button')!;
    expect(toggle.type).toBe('button');
    toggle.querySelector('ds-icon')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(host.clicks.length).toBe(1);
    expect(labels()).toEqual(['Fleet', 'Trucks', 'Cars', 'Unavailable', 'Staff']);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(items()[2].getAttribute('aria-level')).toBe('2');
    expect(items()[2].getAttribute('aria-posinset')).toBe('2');
    expect(items()[2].getAttribute('aria-setsize')).toBe('2');
    expect(items().at(-1)?.querySelector('button')).toBeNull();
    toggle.click();
    expect(tree.isExpanded(1)).toBeFalse();
  });

  it('opens the path to a leaf and forgets all descendants on collapse', () => {
    const initial = host.keys();
    tree.expand(3);
    fixture.detectChanges();
    expect(host.keys()).toEqual(new Set([1, 2]));
    expect(initial.size).toBe(0);
    expect(tree.isExpanded(3)).toBeFalse();
    expect(labels()).toContain('MAZ');
    tree.expand(4);
    tree.toggle(1);
    expect(host.keys().size).toBe(0);
    tree.toggle(1);
    expect(host.keys()).toEqual(new Set([1]));
  });

  it('expands only enabled branches, ignores unknown keys and skips redundant events', () => {
    tree.expand(100);
    tree.toggle(8);
    tree.expand(7);
    tree.collapse(1);
    expect(host.changes).toEqual([]);
    tree.expandAll();
    tree.expandAll();
    tree.expand(3);
    expect(host.changes).toEqual([new Set([1, 2, 4])]);
    tree.collapseAll();
    tree.collapseAll();
    expect(host.changes.length).toBe(2);
    expect(host.keys().size).toBe(0);
  });

  it('accepts external keys and keeps DOM, focus and expansion when data is replaced', () => {
    host.keys.set(new Set([1, 2]));
    fixture.detectChanges();
    const maz = items()[2];
    maz.focus();
    const next = data();
    next[0] = { ...next[0], label: 'Updated fleet' };
    host.nodes.set(next);
    fixture.detectChanges();
    expect(labels()[0]).toBe('Updated fleet');
    expect(items()[2]).toBe(maz);
    expect(document.activeElement).toBe(maz);
    expect(host.changes.length).toBe(0);
    items()[0].click();
    expect(host.clicks[0]).toBe(next[0]);
    host.nodes.set([{ id: 1, label: 'No vehicles' }]);
    fixture.detectChanges();
    expect(host.keys().size).toBe(0);
  });

  it('shows all levels without chevrons and preserves the previous keys in fixed mode', () => {
    tree.expand(1);
    host.expandable.set(false);
    fixture.detectChanges();
    expect(labels()).toContain('MAZ');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
    expect(tree.isExpanded(2)).toBeTrue();
    tree.collapseAll();
    tree.toggle(2);
    tree.expandAll();
    expect(host.keys()).toEqual(new Set([1]));
    host.expandable.set(true);
    fixture.detectChanges();
    expect(labels()).not.toContain('MAZ');
  });

  it('removes descendants of externally closed or newly disabled parents', () => {
    host.keys.set(new Set([1, 2, 4]));
    fixture.detectChanges();
    host.keys.set(new Set([2, 4]));
    fixture.detectChanges();
    expect(host.keys().size).toBe(0);
    tree.expandAll();
    host.nodes.set([{ ...data()[0], disabled: true }]);
    fixture.detectChanges();
    expect(host.keys().size).toBe(0);
  });

  it('keeps disabled rows inert', () => {
    const disabled = items()[1];
    disabled.click();
    disabled.querySelector('button')!.click();
    expect(disabled.getAttribute('aria-disabled')).toBe('true');
    expect(host.clicks.length).toBe(0);
    expect(host.keys().size).toBe(0);
  });

  it('keeps keyboard navigation working when a refresh disables the focused row', () => {
    tree.expand(1);
    fixture.detectChanges();
    items()[1].focus();
    const updated = data();
    updated[0] = {
      ...updated[0],
      children: updated[0].children?.map((child) => ({ ...child, disabled: child.id === 2 })),
    };
    host.nodes.set(updated);
    fixture.detectChanges();
    expect(document.activeElement).toBe(items()[0]);
    press('ArrowDown');
    expect(document.activeElement).toBe(items()[2]);
  });

  it('leaves focus outside the tree when the previous row disappears', () => {
    tree.expand(1);
    fixture.detectChanges();
    items()[1].focus();
    const outside = document.createElement('button');
    fixture.nativeElement.append(outside);
    outside.focus();
    tree.collapseAll();
    fixture.detectChanges();
    expect(document.activeElement).toBe(outside);
  });

  it('navigates visible rows, skips disabled nodes and restores focus after collapse', () => {
    items()[0].focus();
    press('ArrowRight');
    press('ArrowRight');
    expect(document.activeElement).toBe(items()[1]);
    press('ArrowDown');
    press('Enter');
    expect(host.clicks[0].id).toBe(4);
    press('ArrowDown');
    expect(document.activeElement).toBe(items().at(-1)!);
    press('ArrowUp');
    press('ArrowLeft');
    expect(document.activeElement).toBe(items()[0]);
    press('ArrowLeft');
    expect(host.keys().size).toBe(0);
    press('End');
    expect(document.activeElement).toBe(items().at(-1)!);
    press('Home');
    expect(document.activeElement).toBe(items()[0]);
    tree.expandAll();
    fixture.detectChanges();
    items()[2].focus();
    tree.collapseAll();
    fixture.detectChanges();
    expect(document.activeElement).toBe(items()[0]);
  });
});

interface Entry {
  key: string;
  title: string;
  items?: Entry[];
}

@Component({
  imports: [DsTreeComponent, DsTreeNodeDirective, DsCheckboxComponent, DsSwitchComponent],
  template: `
    <ds-tree
      [nodes]="data"
      [childrenAccessor]="children"
      [keyAccessor]="key"
      [labelAccessor]="label"
      [disabledAccessor]="disabled"
      (nodeClick)="last = $event"
    >
      <ng-template
        [dsTreeNode]="data"
        let-entry
        let-depth="level"
        let-open="expanded"
        let-branch="hasChildren"
      >
        <span>{{ entry.title }} {{ depth }} {{ open }} {{ branch }}</span>
        <ds-checkbox label="Select" />
        <ds-switch label="Enable" />
        <button type="button">Action</button>
      </ng-template>
    </ds-tree>
  `,
})
class CustomHost {
  readonly data: Entry[] = [{ key: 'root', title: 'Group', items: [{ key: 'a', title: 'A' }] }];
  readonly key = (node: Entry) => node.key;
  readonly label = (node: Entry) => node.title;
  readonly disabled = (node: Entry) => node.key === 'a';
  readonly children = (node: Entry) => node.items;
  last?: Entry;
}

describe('DsTree custom rows', () => {
  it('keeps initially supplied expansion keys until the first nodes arrive', () => {
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    host.nodes.set([]);
    host.keys.set(new Set([1, 2]));
    fixture.detectChanges();
    host.nodes.set(data());
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('MAZ');
    host.nodes.set([]);
    fixture.detectChanges();
    expect(host.keys().size).toBe(0);
  });

  it('supports accessors, isolated controls, template context and runtime translations without binding keys', () => {
    const locale = signal('en');
    TestBed.configureTestingModule({ providers: [provideDsLocale({ locale })] });
    const fixture = TestBed.createComponent(CustomHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement.querySelector('[role=treeitem]');
    const toggle = root.querySelector('button')!;
    expect(toggle.getAttribute('aria-label')).toBe('Expand Group');
    toggle.click();
    locale.set('ru');
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-label')).toBe('Свернуть Group');
    expect(root.textContent).toContain('Group 0 true true');
    expect(root.nextElementSibling?.textContent).toContain('A 1 false false');
    expect(root.nextElementSibling?.getAttribute('aria-disabled')).toBe('true');
    root.querySelectorAll<HTMLElement>('label, .content button').forEach((el) => el.click());
    expect(root.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.componentInstance.last).toBeUndefined();
    root.querySelector<HTMLElement>('.content span')!.click();
    expect(fixture.componentInstance.last).toBe(fixture.componentInstance.data[0]);
  });
});
