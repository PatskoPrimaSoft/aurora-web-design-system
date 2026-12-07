import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  AuroraScopeDirective,
  DsBannerComponent,
  DsButtonComponent,
  DsRadioGroupComponent,
  type DsBannerAnnouncement,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { bannerSnippets } from './banner-page.snippets';

@Component({
  selector: 'aurora-banner-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    ExampleBlockComponent,
    AuroraScopeDirective,
    DsBannerComponent,
    DsButtonComponent,
    DsRadioGroupComponent,
  ],
  templateUrl: './banner-page.component.html',
  styleUrl: './banner-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BannerPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = bannerSnippets;
  protected readonly shown = signal(true);
  protected readonly days = signal(365);
  protected readonly periodButton = viewChild.required<
    DsButtonComponent,
    ElementRef<HTMLButtonElement>
  >('period', {
    read: ElementRef,
  });
  protected readonly showButton = viewChild.required<
    DsButtonComponent,
    ElementRef<HTMLButtonElement>
  >('show', {
    read: ElementRef,
  });
  protected readonly modes = [
    { value: 'off', label: 'Без объявления' },
    { value: 'polite', label: 'Обычное' },
    { value: 'assertive', label: 'Срочное' },
  ];
  protected readonly mode = signal<DsBannerAnnouncement>('polite');
  protected readonly offline = signal(false);

  protected setMode(value: string): void {
    if (value === 'off' || value === 'polite' || value === 'assertive') this.mode.set(value);
  }
}
