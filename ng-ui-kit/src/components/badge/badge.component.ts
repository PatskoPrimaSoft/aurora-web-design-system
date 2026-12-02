import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type DsBadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export type DsBadgeSize = 'sm' | 'md';

/** Информационная метка. Содержимое и размещение задаёт родитель. */
@Component({
  selector: 'ds-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content />',
  styleUrl: './badge.component.css',
  host: {
    '[attr.data-ds-size]': 'size()',
    '[style.background-color]': 'background() ?? toneToken("bg")',
    '[style.border-color]': 'background() ? "transparent" : toneToken("line")',
    '[style.color]': 'customInk() ?? toneToken("fg")',
  },
})
export class DsBadgeComponent {
  readonly tone = input<DsBadgeTone>('neutral');
  readonly size = input<DsBadgeSize>('md');
  /** Непрозрачный HEX в формате #RGB или #RRGGBB. */
  readonly backgroundColor = input<string | null>();

  protected readonly background = computed(() => {
    const hex = this.backgroundColor()?.trim();
    if (!hex || !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(hex)) return null;
    return hex.length === 4 ? '#' + [...hex.slice(1)].map(digit => digit + digit).join('') : hex;
  });

  protected readonly customInk = computed(() => {
    const hex = this.background();
    if (!hex) return null;
    const channel = (offset: number) => {
      const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    };
    const luminance = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
    // Compare WCAG contrast against white and black for the user-supplied background.
    return 1.05 / (luminance + 0.05) > (luminance + 0.05) / 0.05 ? 'white' : 'black';
  });

  protected toneToken(part: 'bg' | 'fg' | 'line'): string {
    return `var(--ds-${this.tone()}-${part})`;
  }
}
