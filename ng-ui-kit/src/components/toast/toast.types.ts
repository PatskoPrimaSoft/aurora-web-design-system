export type DsToastTone = 'info' | 'success' | 'warning' | 'danger';

interface ToastLayout {
  maxVisible?: number;
  position?: {
    vertical?: 'top' | 'bottom';
    horizontal?: 'left' | 'center' | 'right';
  };
}

export interface DsToastOptions extends ToastLayout {
  tone?: DsToastTone;
  /** Milliseconds from appearance. Zero keeps the message until dismissal. */
  durationMs?: number;
}

export interface DsToastConfig extends ToastLayout {
  durationMs?: number;
  closeLabel?: string;
  /** Evaluated once in the service's injection context. Defaults to document.body. */
  container?: () => HTMLElement;
}

export interface ToastEntry {
  readonly id: number;
  readonly message: string;
  readonly tone: DsToastTone;
  readonly durationMs: number;
  readonly origin: HTMLElement | null;
  readonly position: string;
  readonly maxVisible: number;
}
