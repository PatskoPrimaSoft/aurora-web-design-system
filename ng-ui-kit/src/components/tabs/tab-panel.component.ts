import { ChangeDetectionStrategy, Component, inject, InjectionToken, input, Signal } from '@angular/core';

export const TAB_GROUP = new InjectionToken<{
  selected: Signal<string | null>;
  tabId(value: string): string;
  panelId(value: string): string;
}>('Aurora tab group');

@Component({
  selector: 'ds-tab-panel',
  template: '<ng-content />',
  styles: `
    :host { display: block; }
    :host([hidden]) { display: none; }
    :host(:focus-visible) {
      outline: var(--ds-focus-width) solid var(--ds-focus-color);
      outline-offset: var(--ds-focus-offset);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'tabpanel',
    '[attr.id]': 'group.panelId(value())',
    '[attr.aria-labelledby]': 'group.tabId(value())',
    '[hidden]': 'group.selected() !== value()',
    '[attr.tabindex]': 'group.selected() === value() ? 0 : -1',
  },
})
export class DsTabPanelComponent {
  readonly value = input.required<string>();
  protected readonly group = inject(TAB_GROUP);
}
