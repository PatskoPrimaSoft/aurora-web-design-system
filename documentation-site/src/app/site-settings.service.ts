import { Injectable, computed, signal } from '@angular/core';
import type {
  DsAppearance,
  DsDensity,
  DsSelectOption,
  DsTheme,
} from '@primasoftllc/design-system/ui-kit';

function options<T extends string>(...values: T[]): DsSelectOption<T>[] {
  return values.map((id) => ({ id, label: id }));
}

/** Settings apply to demonstrations; documentation stays DEFAULT/light/cozy. */
@Injectable({ providedIn: 'root' })
export class SiteSettingsService {
  readonly themeOptions = options<DsTheme>('DEFAULT', 'RED2');
  readonly appearanceOptions = options<DsAppearance>('light', 'dark');
  readonly densityOptions = options<DsDensity>('cozy', 'compact');
  readonly theme = signal<DsTheme>('DEFAULT');
  readonly appearance = signal<DsAppearance>('light');
  readonly density = signal<DsDensity>('cozy');
  readonly queryParams = computed(() => ({
    theme: this.theme(),
    appearance: this.appearance(),
    density: this.density(),
  }));
}
