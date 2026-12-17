import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, input, NgZone, output } from '@angular/core';
import { DsLocaleService } from '../../locale/locale.service';
import { ToastCardComponent } from './toast-card.component';
import type { ToastEntry } from './toast.types';

/** Stack geometry, item spacing and reduced-motion rules come from Aurora styles.css. */
@Component({
  selector: 'ds-toast-stack',
  imports: [ToastCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-ds-toast-stack': '', '[attr.data-position]': 'position()' },
  styles: `
    :host([popover]) {
      top: auto;
      width: auto;
      height: auto;
      margin: 0;
      padding: 0;
      border: 0;
      overflow: visible;
      background: transparent;
      color: inherit;
    }
    :host::backdrop { background: transparent; pointer-events: none; }
    :host([data-position^='top-']) { top: max(24px, env(safe-area-inset-top)); bottom: auto; }
    :host([data-position$='-left']) { align-items: flex-start; }
    :host([data-position$='-right']) { align-items: flex-end; }
    [data-layer-moved] ds-toast-card { animation-name: none; }
    @starting-style {
      [data-from-queue]:not([data-layer-moved]) { grid-template-rows: 0fr; padding-top: 0; }
    }
  `,
  template: `
    <div data-ds-toast-label aria-live="polite" aria-relevant="additions">
      @for (entry of entries(); track entry.id) { <div>{{ entry.message }}</div> }
    </div>
    @for (entry of entries(); track entry.id) {
      <div data-ds-toast-item #item [attr.data-from-queue]="entry.id === promotedId() ? '' : null">
        <div data-ds-toast-clip>
          <ds-toast-card [entry]="entry" [closeLabel]="closeLabel() || translations().toast.close"
            (dismiss)="close(entry, item)" />
        </div>
      </div>
    }
  `,
})
export class ToastStackComponent {
  readonly entries = input<readonly ToastEntry[]>([]);
  readonly promotedId = input<number | null>(null);
  readonly position = input.required<string>();
  readonly closeLabel = input<string>();
  readonly dismiss = output<ToastEntry>();
  protected readonly translations = inject(DsLocaleService).translations;
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly zone = inject(NgZone);
  private home?: HTMLElement;
  private modalObserver?: MutationObserver;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.modalObserver?.disconnect();
    });
  }

  /** Keep modal keyboard access while anchoring the visible stack to the viewport. */
  syncModalLayer(): void {
    this.home ??= this.host.parentElement!;
    if (this.entries().length && !this.modalObserver) {
      this.zone.runOutsideAngular(() => {
        this.modalObserver = new MutationObserver(records => {
          if (!this.host.isConnected || records.some(record =>
            record.type === 'attributes' && (record.target as Element).localName === 'dialog'
          )) this.placeStack();
        });
        this.modalObserver.observe(this.host.ownerDocument, {
          subtree: true, childList: true, attributes: true, attributeFilter: ['open'],
        });
      });
    } else if (!this.entries().length) {
      this.modalObserver?.disconnect();
      this.modalObserver = undefined;
    }
    this.placeStack();
  }

  private placeStack(): void {
    const doc = this.host.ownerDocument;
    const modal = this.entries().length
      ? doc.activeElement?.closest('dialog:modal') ?? doc.querySelector('dialog:modal')
      : null;
    // Outside a native modal the page is inert. Move the existing view to keep its timers and queue.
    const parent = modal && !modal.contains(this.home!) ? modal : this.home!;
    const moving = this.host.parentElement !== parent;
    const changingLayer = modal ? !this.host.matches(':popover-open') : this.host.hasAttribute('popover');
    if (!moving && !changingLayer) return;

    // Reparenting or reopening a popover restarts CSS entry effects on its mounted children.
    this.host.querySelectorAll('[data-ds-toast-item]').forEach(item => {
      item.setAttribute('data-layer-moved', '');
    });
    if (moving) parent.append(this.host);
    if (modal) {
      if (!this.host.matches(':popover-open')) {
        this.host.popover = 'manual';
        this.host.showPopover();
      }
    } else {
      this.host.removeAttribute('popover');
    }
  }

  protected async close(entry: ToastEntry, item: HTMLElement): Promise<void> {
    item.dataset['exiting'] = 'true';
    // Keep the slot until the Aurora collapse finishes. Reduced motion has no transition to await.
    const transitions = item.getAnimations().filter(animation => 'transitionProperty' in animation);
    if (transitions.length) await Promise.allSettled(transitions.map(animation => animation.finished));
    if (!this.destroyed) this.dismiss.emit(entry);
  }
}
