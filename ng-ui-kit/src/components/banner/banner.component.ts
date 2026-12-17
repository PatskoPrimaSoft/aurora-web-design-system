import { booleanAttribute, ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { DsLocaleService } from '../../locale/locale.service';
import { DsButtonComponent } from '../button/button.component';
import { DsIconComponent } from '../icon/icon.component';
import { DsTooltipDirective } from '../tooltip/tooltip.directive';

export type DsBannerTone = 'info' | 'success' | 'warning' | 'danger';
export type DsBannerAnnouncement = 'off' | 'polite' | 'assertive';

const icons: Record<DsBannerTone, string> = {
  info: 'info',
  success: 'check_circle',
  warning: 'warning',
  danger: 'error',
};

/** Сообщение внутри страницы. Условием показа и закрытием управляет родитель. */
@Component({
  selector: 'ds-banner',
  imports: [DsIconComponent, DsButtonComponent, DsTooltipDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './banner.component.css',
  template: `
    @if (body()) {
      <ds-icon [name]="icon()" />
    }
    <div class="content" [attr.role]="liveRole()" [attr.aria-atomic]="liveRole() ? 'true' : null">
      @if (heading()) { <strong class="heading">{{ heading() }}</strong> }
      @if (body()) { <div>{{ body() }}</div> }
      <div class="projected"><ng-content /></div>
    </div>
    @if (closable()) {
      <button dsButton type="button" tone="ghost" size="sm" icon="close"
        [attr.aria-label]="resolvedCloseLabel()" [dsTooltip]="resolvedCloseLabel()"
        (click)="closeRequested.emit()"></button>
    }
  `,
  host: {
    // The title is visible content; do not repeat it in a native hover tooltip.
    '[attr.title]': 'null',
    '[style.background-color]': '"var(--ds-" + tone() + "-bg)"',
    '[style.--_ds-banner-heading]': '"var(--ds-" + tone() + "-fg)"',
    '[style.--_ds-banner-icon]': '"var(--ds-" + tone() + "-solid)"',
  },
})
export class DsBannerComponent {
  readonly tone = input<DsBannerTone>('info');
  readonly title = input<string | null>();
  readonly message = input<string | null>();
  readonly closable = input(false, { transform: booleanAttribute });
  readonly closeLabel = input('');
  readonly closeRequested = output<void>();
  readonly announcement = input<DsBannerAnnouncement>('off');

  private readonly translations = inject(DsLocaleService).translations;
  protected readonly resolvedCloseLabel = computed(() => this.closeLabel().trim() || this.translations().banner.close);
  protected readonly heading = computed(() => this.title()?.trim());
  protected readonly body = computed(() => this.message()?.trim());
  protected readonly icon = computed(() => icons[this.tone()]);
  protected readonly liveRole = computed(() => {
    switch (this.announcement()) {
      case 'polite': return 'status';
      case 'assertive': return 'alert';
      default: return null;
    }
  });
}
