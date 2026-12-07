import { Component, signal } from '@angular/core';
import { DsBannerComponent, type DsBannerAnnouncement, type DsBannerTone } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'banner-demo',
  imports: [DsBannerComponent],
  template: `
    @if (shown()) {
      <ds-banner [tone]="tone" [announcement]="mode" title="Окно обслуживания"
        message="Обновление запланировано на вечер." closable (closeRequested)="shown.set(false)">
        <a href="#details">Подробнее об обновлении</a>
      </ds-banner>
    }
  `,
})
export class BannerDemo {
  readonly shown = signal(true);
  readonly tone: DsBannerTone = 'info';
  readonly mode: DsBannerAnnouncement = 'polite';
}
