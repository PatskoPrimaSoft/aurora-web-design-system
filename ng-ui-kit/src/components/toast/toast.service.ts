import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ApplicationRef, ComponentRef, createComponent, DestroyRef, EnvironmentInjector, inject,
  Injectable, InjectionToken, Injector, PLATFORM_ID, type Provider,
} from '@angular/core';
import { ToastStackComponent } from './toast-stack.component';
import type { DsToastConfig, DsToastOptions, ToastEntry } from './toast.types';

export type { DsToastConfig, DsToastOptions, DsToastTone } from './toast.types';

const configToken = new InjectionToken<DsToastConfig>('Aurora toast configuration');

export function provideDsToast(config: DsToastConfig = {}): Provider[] {
  return [{ provide: configToken, useValue: config }, DsToastService];
}

function duration(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) && value >= 0 ? value : fallback;
}

function capacity(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isSafeInteger(value) && value > 0 ? value : fallback;
}

/** One FIFO queue per provider. Waiting entries acquire timers only when rendered. */
@Injectable()
export class DsToastService {
  private readonly config = inject(configToken);
  private readonly document = inject(DOCUMENT);
  private readonly durationMs = duration(this.config.durationMs, 3000);
  private readonly limit = capacity(this.config.maxVisible, 1);
  private nextId = 0;
  private readonly queue: ToastEntry[] = [];
  private readonly stack?: ComponentRef<ToastStackComponent>;

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const container = this.config.container?.() ?? this.document.body;
    const app = inject(ApplicationRef);
    const stack = createComponent(ToastStackComponent, {
      environmentInjector: inject(EnvironmentInjector),
      elementInjector: inject(Injector),
    });
    this.stack = stack;
    stack.setInput('position', this.position());
    stack.setInput('closeLabel', this.config.closeLabel?.trim());
    stack.instance.dismiss.subscribe(entry => this.dismiss(entry));
    container.append(stack.location.nativeElement);
    app.attachView(stack.hostView);
    stack.changeDetectorRef.detectChanges();
    inject(DestroyRef).onDestroy(() => {
      if (!stack.hostView.destroyed) stack.destroy();
      stack.location.nativeElement.remove();
      this.queue.length = 0;
    });
  }

  show(message: string, options: DsToastOptions = {}): void {
    if (!this.stack || this.stack.hostView.destroyed || !message.trim()) return;
    this.queue.push({
      id: this.nextId++,
      message: message.trim(),
      tone: options.tone ?? 'info',
      durationMs: duration(options.durationMs, this.durationMs),
      position: this.position(options.position),
      maxVisible: capacity(options.maxVisible, this.limit),
      origin: this.focusOrigin(this.stack.location.nativeElement),
    });
    if (this.queue.length <= this.queue[0].maxVisible) this.render(this.stack);
  }

  private position(override?: DsToastOptions['position']): string {
    const vertical = override?.vertical ?? this.config.position?.vertical ?? 'bottom';
    const horizontal = override?.horizontal ?? this.config.position?.horizontal ?? 'center';
    return vertical + '-' + horizontal;
  }

  private focusOrigin(host: HTMLElement): HTMLElement | null {
    const active = this.document.activeElement;
    if (!(active instanceof HTMLElement)) return null;
    if (!host.contains(active)) return active;
    // An event may arrive while reading another toast. Its close button is temporary.
    const cards = Array.from(host.querySelectorAll('[data-ds-toast]'));
    const focused = cards.findIndex(card => card.contains(active));
    return this.queue[focused]?.origin ?? null;
  }

  private dismiss(entry: ToastEntry): void {
    const index = this.queue.indexOf(entry);
    if (index < 0 || !this.stack) return;
    const host: HTMLElement = this.stack.location.nativeElement;
    const cards = host.querySelectorAll('[data-ds-toast]');
    const restoreFocus = cards[index]?.contains(this.document.activeElement);
    this.queue.splice(index, 1);
    this.render(this.stack, cards.length - 1);
    if (restoreFocus) {
      const buttons = host.querySelectorAll<HTMLButtonElement>('[data-ds-toast-item]:not([data-exiting]) button');
      const target = buttons[Math.min(index, buttons.length - 1)] ?? entry.origin;
      if (target?.isConnected) target.focus({ preventScroll: true });
    }
  }

  private render(stack: ComponentRef<ToastStackComponent>, promotionIndex?: number): void {
    const first = this.queue[0];
    const visible: ToastEntry[] = [];
    // A different layout waits its turn so visible cards never jump between corners.
    for (const entry of this.queue) {
      if (visible.length === first.maxVisible || entry.position !== first.position ||
          entry.maxVisible !== first.maxVisible) break;
      visible.push(entry);
    }
    if (first) stack.setInput('position', first.position);
    if (promotionIndex !== undefined) stack.setInput('promotedId', visible[promotionIndex]?.id ?? null);
    stack.setInput('entries', visible);
    stack.instance.syncModalLayer();
    stack.changeDetectorRef.detectChanges();
  }
}
