import { ChangeDetectionStrategy, Component, InjectionToken } from '@angular/core';

/** Внутренний источник подписи для компонентов со встроенной подсказкой. */
export const TOOLTIP_DEFAULT_TEXT = new InjectionToken<() => string | null>('Aurora tooltip text');

@Component({
  selector: 'ds-tooltip-surface',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'tooltip', popover: 'manual' },
  template: '',
  styleUrl: './tooltip-surface.component.css',
})
export class TooltipSurfaceComponent {}
