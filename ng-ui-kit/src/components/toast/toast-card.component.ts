import {
  AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, input, output, signal,
} from '@angular/core';
import { DsButtonComponent } from '../button/button.component';
import { DsIconComponent } from '../icon/icon.component';
import type { DsToastTone, ToastEntry } from './toast.types';

const icons: Record<DsToastTone, string> = {
  info: 'info', success: 'check_circle', warning: 'warning', danger: 'error',
};

@Component({
  selector: 'ds-toast-card',
  imports: [DsButtonComponent, DsIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-ds-toast': '',
    '(pointerenter)': 'hover($event.pointerType === "mouse")',
    '(pointerleave)': 'hover(false)',
    '(focusin)': 'focus(true)',
    '(focusout)': 'focus(host.contains($event.relatedTarget))',
  },
  styles: `
    :host {
      box-sizing: border-box;
      width: 100%;
      min-width: 0;
      min-height: var(--ds-control-h-lg);
      padding: var(--ds-pad-tight) var(--ds-pad-sm) var(--ds-pad-tight) var(--ds-pad-md);
      border-radius: var(--ds-radius-md);
      background: var(--ds-surface-inverse);
      color: var(--ds-fg-on-inverse);
      box-shadow: var(--ds-shadow-lg);
    }
  `,
  template: `
    <span data-ds-toast-icon [style.color]="'var(--ds-' + entry().tone + '-fg-on-inverse)'">
      <ds-icon [name]="icons[entry().tone]" />
    </span>
    <span data-ds-toast-body>{{ entry().message }}</span>
    <button dsButton data-ds-toast-close tone="inverse" icon="close"
      [attr.aria-label]="closeLabel()" [attr.tabindex]="closing() ? -1 : null"
      [aria-disabled]="closing() || null" (click)="close()"></button>
  `,
})
export class ToastCardComponent implements AfterViewInit {
  readonly entry = input.required<ToastEntry>();
  readonly closeLabel = input.required<string>();
  readonly dismiss = output<void>();
  protected readonly closing = signal(false);
  protected readonly icons = icons;
  protected readonly host = inject(ElementRef<HTMLElement>).nativeElement;
  private hovered = false;
  private focused = false;
  private remaining = 0;
  private started = 0;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  ngAfterViewInit(): void {
    this.remaining = this.entry().durationMs;
    this.updateTimer();
  }

  protected hover(value: boolean): void {
    this.hovered = value;
    this.updateTimer();
  }

  protected focus(value: boolean): void {
    this.focused = value;
    this.updateTimer();
  }

  protected close(): void {
    if (this.closing()) return;
    this.closing.set(true);
    clearTimeout(this.timer);
    this.dismiss.emit();
  }

  private updateTimer(): void {
    if (this.closing() || this.entry().durationMs === 0) return;
    if (this.hovered || this.focused) {
      if (this.timer !== undefined) {
        clearTimeout(this.timer);
        this.timer = undefined;
        this.remaining = Math.max(0, this.remaining - (Date.now() - this.started));
      }
    } else if (this.timer === undefined) {
      this.started = Date.now();
      this.timer = setTimeout(() => this.close(), this.remaining);
    }
  }
}
