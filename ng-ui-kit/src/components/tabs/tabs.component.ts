import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect, ChangeDetectionStrategy, Component, computed, contentChild, contentChildren,
  ElementRef, forwardRef, input, model, viewChild, viewChildren,
} from '@angular/core';
import { DsTabItem, DsTabLabelDirective } from './tab-label.directive';
import { DsTabPanelComponent, TAB_GROUP } from './tab-panel.component';

export type DsTabsVariant = 'underline' | 'segmented';

let nextGroup = 0;

@Component({
  selector: 'ds-tabs',
  imports: [NgTemplateOutlet],
  providers: [{ provide: TAB_GROUP, useExisting: forwardRef(() => DsTabsComponent) }],
  host: { '[attr.aria-label]': 'null' },
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsTabsComponent {
  readonly items = input.required<readonly DsTabItem[]>();
  readonly active = model<string | null>(null);
  readonly variant = input<DsTabsVariant>('underline');
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  protected readonly label = contentChild(DsTabLabelDirective, { descendants: false });
  private readonly panels = contentChildren(DsTabPanelComponent);
  protected readonly panelValues = computed(() => new Set(this.panels().map(panel => panel.value())));
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tab');
  private readonly indicator = viewChild<ElementRef<HTMLElement>>('indicator');
  private readonly prefix = 'ds-tabs-' + nextGroup++;

  /** @internal Also read by projected panels so both sides always agree during an items update. */
  readonly selected = computed(() => {
    const items = this.items();
    const active = this.active();
    return items.some(item => item.id === active && !item.disabled)
      ? active : items.find(item => !item.disabled)?.id ?? null;
  });

  constructor() {
    // Notify the parent after rendering if its selection disappeared or became disabled.
    afterRenderEffect(() => {
      const selected = this.selected();
      if (this.active() !== selected) this.active.set(selected);
    });
    afterRenderEffect(() => {
      const id = this.selected();
      const buttons = this.buttons();
      const index = this.items().findIndex(item => item.id === id);
      this.position(buttons[index]?.nativeElement, true);
    });
    afterRenderEffect(onCleanup => {
      const viewport = this.viewport().nativeElement;
      const buttons = this.buttons();
      const observer = new ResizeObserver(() => {
        const current = buttons.find(button => button.nativeElement.tabIndex === 0);
        this.position(current?.nativeElement, false);
      });
      observer.observe(viewport);
      for (const button of buttons) observer.observe(button.nativeElement);
      onCleanup(() => observer.disconnect());
    });
  }

  /** @internal */
  tabId(value: string): string {
    return this.prefix + '-tab-' + encodeURIComponent(value);
  }

  /** @internal */
  panelId(value: string): string {
    return this.prefix + '-panel-' + encodeURIComponent(value);
  }

  protected select(item: DsTabItem): void {
    if (!item.disabled && this.selected() !== item.id) this.active.set(item.id);
  }

  protected onKey(event: KeyboardEvent, current: DsTabItem): void {
    const enabled = this.items().filter(item => !item.disabled);
    const index = enabled.indexOf(current);
    if (index < 0) return;
    let next: DsTabItem;
    switch (event.key) {
      case 'Home':
        next = enabled[0];
        break;
      case 'End':
        next = enabled[enabled.length - 1];
        break;
      case 'ArrowLeft':
        next = enabled[(index + enabled.length - 1) % enabled.length];
        break;
      case 'ArrowRight':
        next = enabled[(index + 1) % enabled.length];
        break;
      default:
        return;
    }
    event.preventDefault();
    this.buttons()[this.items().indexOf(next)].nativeElement.focus({ preventScroll: true });
    this.select(next);
  }

  protected reveal(button: HTMLButtonElement): void {
    const viewport = this.viewport().nativeElement;
    if (viewport.scrollWidth <= viewport.clientWidth) return;
    const inset = parseFloat(getComputedStyle(viewport).paddingLeft);
    const bounds = viewport.getBoundingClientRect();
    const tab = button.getBoundingClientRect();
    if (tab.left < bounds.left + inset || tab.width > bounds.width - 2 * inset) {
      viewport.scrollLeft += tab.left - bounds.left - inset;
    } else if (tab.right > bounds.right - inset) {
      viewport.scrollLeft += tab.right - bounds.right + inset;
    }
  }

  private position(button: HTMLButtonElement | undefined, animate: boolean): void {
    if (!button) return;
    this.reveal(button);
    const marker = this.indicator()?.nativeElement;
    if (!marker) return;
    const left = button.offsetLeft + 'px';
    const width = button.offsetWidth + 'px';
    if (marker.style.left === left && marker.style.width === width) return;
    marker.classList.toggle('moving', animate && !!marker.style.width);
    marker.style.left = left;
    marker.style.width = width;
  }
}
