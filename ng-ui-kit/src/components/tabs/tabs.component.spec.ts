import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DsTabItem, DsTabLabelDirective } from './tab-label.directive';
import { DsTabPanelComponent } from './tab-panel.component';
import { DsTabsComponent } from './tabs.component';

const items = [
  { id: 'a', label: 'Первая', count: 2 },
  { id: 'b', label: 'Вторая', count: 0, disabled: true },
  { id: 'c', label: 'Третья', count: 1 },
];

@Component({
  imports: [DsTabsComponent, DsTabPanelComponent, DsTabLabelDirective],
  template: `
    <ds-tabs aria-label="Разделы" [items]="items()" [(active)]="active"
      (activeChange)="changes.push($event)">
      <ng-template [dsTabLabel]="items()" let-item let-current="active">
        <span [class.current]="current">{{ item.label }} ({{ item.count }})</span>
      </ng-template>
      @if (showPanel()) {
        <ds-tab-panel value="a"><input aria-label="Черновик" /></ds-tab-panel>
      }
      <ds-tab-panel value="c">Содержимое</ds-tab-panel>
    </ds-tabs>
    <ds-tabs aria-label="Другая группа" [items]="items()" />
  `,
})
class Host {
  readonly active = signal<string | null>('c');
  readonly items = signal(items);
  readonly showPanel = signal(true);
  readonly changes: (string | null)[] = [];
}

describe('DsTabs', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let group: HTMLElement;
  const tabs = () => Array.from(group.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const key = (tab: HTMLButtonElement, name: string) =>
    tab.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    group = fixture.nativeElement.querySelector('ds-tabs');
  });

  it('accepts initial and programmatic changes silently and emits a user selection once', () => {
    expect(tabs().map(tab => tab.tabIndex)).toEqual([-1, -1, 0]);
    expect(host.changes).toEqual([]);
    host.active.set('a');
    fixture.detectChanges();
    expect(tabs()[0].getAttribute('aria-selected')).toBe('true');
    tabs()[1].click();
    tabs()[0].click();
    expect(host.changes).toEqual([]);
    tabs()[2].click();
    tabs()[2].click();
    expect(host.changes).toEqual(['c']);
    expect(host.active()).toBe('c');
  });

  it('normalizes selection on disable, empty lists and repopulation, preserving valid ids on reorder', async () => {
    const update = async (next: typeof items) => {
      host.items.set(next);
      fixture.detectChanges();
      await fixture.whenStable();
    };
    await update(items.map(item => ({ ...item, disabled: item.id !== 'a' })));
    expect(host.active()).toBe('a');
    await update([items[1]]);
    expect(tabs()[0].tabIndex).toBe(-1);
    await update([]);
    expect(host.active()).toBeNull();
    await update([items[1], items[2], items[0]]);
    await update([...items]);
    expect(host.active()).toBe('c');
    expect(host.changes).toEqual(['a', null, 'c']);
    host.active.set('missing');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.active()).toBe('a');
    // Invalid input can resolve to the same tab that was already visible.
    host.active.set(null);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.active()).toBe('a');
    expect(host.changes).toEqual(['a', null, 'c', 'a', 'a']);
  });

  it('wraps keyboard selection, skips disabled tabs and keeps one tab stop', () => {
    const [first, , last] = tabs();
    last.focus();
    for (const [from, pressed, to] of [
      [last, 'ArrowRight', first], [first, 'ArrowLeft', last],
      [last, 'Home', first], [first, 'End', last],
    ] as const) {
      expect(key(from, pressed)).toBeFalse();
      fixture.detectChanges();
      expect(document.activeElement).toBe(to);
      expect(tabs().filter(tab => tab.tabIndex === 0)).toEqual([to]);
    }
    expect(key(last, 'Tab')).toBeTrue();
    expect(host.changes).toEqual(['a', 'c', 'a', 'c']);
  });

  it('gives custom headers the original item and selected state; standalone groups have plain labels', () => {
    expect(tabs()[0].textContent).toContain('Первая (2)');
    expect(tabs()[2].querySelector('.current')).not.toBeNull();
    expect(group.querySelector('[role="tablist"]')?.getAttribute('aria-label')).toBe('Разделы');
    const other: HTMLElement = fixture.nativeElement.querySelectorAll('ds-tabs')[1];
    const plain = other.querySelector('button')!;
    expect(plain.textContent?.trim()).toBe('Первая');
    expect(plain.tabIndex).toBe(0);
    expect(plain.id).not.toBe(tabs()[0].id);
    expect(plain.hasAttribute('aria-controls')).toBeFalse();
  });

  it('links only existing panels and retains DOM state when switching', () => {
    const [first, disabled, last] = tabs();
    const panel = document.getElementById(first.getAttribute('aria-controls')!)!;
    expect(panel.getAttribute('aria-labelledby')).toBe(first.id);
    expect(panel.hidden).toBeTrue();
    expect(disabled.hasAttribute('aria-controls')).toBeFalse();
    first.click();
    fixture.detectChanges();
    expect(panel.hidden).toBeFalse();
    expect(panel.tabIndex).toBe(0);
    const draft = panel.querySelector('input')!;
    draft.value = 'Черновик';
    last.click();
    fixture.detectChanges();
    first.click();
    fixture.detectChanges();
    expect(panel.querySelector('input')?.value).toBe('Черновик');
    host.showPanel.set(false);
    fixture.detectChanges();
    expect(first.hasAttribute('aria-controls')).toBeFalse();
  });

  it('keeps an overflowing selection visible inside the rail and respects reduced motion', async () => {
    const simple = TestBed.createComponent(DsTabsComponent);
    const long: DsTabItem[] = Array.from({ length: 12 }, (_, i) => ({
      id: String(i), label: 'Раздел номер ' + i,
    }));
    simple.nativeElement.style.width = '200px';
    simple.componentRef.setInput('items', long);
    simple.detectChanges();
    await simple.whenStable();
    simple.componentRef.setInput('active', '11');
    simple.detectChanges();
    await simple.whenStable();
    const viewport: HTMLElement = simple.nativeElement.querySelector('.viewport');
    const active: HTMLElement = simple.nativeElement.querySelector('[aria-selected="true"]');
    const marker: HTMLElement = simple.nativeElement.querySelector('.indicator');
    expect(viewport.scrollLeft).toBeGreaterThan(0);
    expect(active.getBoundingClientRect().right).toBeLessThanOrEqual(viewport.getBoundingClientRect().right + 1);
    expect(parseFloat(marker.style.width)).toBe(active.offsetWidth);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      expect(getComputedStyle(marker).transitionDuration).toBe('0s');
    }
    simple.componentRef.setInput('variant', 'segmented');
    simple.detectChanges();
    expect(simple.nativeElement.querySelector('.segmented')).not.toBeNull();
    expect(simple.nativeElement.querySelector('.indicator')).toBeNull();
  });
});
