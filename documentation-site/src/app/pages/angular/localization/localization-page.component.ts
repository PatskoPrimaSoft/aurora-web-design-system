import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  createEnvironmentInjector,
  DestroyRef,
  EnvironmentInjector,
  inject,
  signal,
} from '@angular/core';
import {
  AuroraScopeDirective,
  DsBannerComponent,
  DsButtonComponent,
  DsCardComponent,
  DsSwitchComponent,
  provideDsLocale,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { localizationSnippets } from './localization-page.snippets';

@Component({
  selector: 'aurora-localization-page',
  imports: [
    ArticleLayoutComponent,
    AuroraScopeDirective,
    CodeBlockComponent,
    DsBannerComponent,
    DsButtonComponent,
    DsCardComponent,
    DsSwitchComponent,
    NgTemplateOutlet,
  ],
  templateUrl: './localization-page.component.html',
  styleUrl: './localization-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocalizationPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = localizationSnippets;
  protected readonly labelToken = '{{label}}';
  protected readonly language = signal('ru-RU');
  protected readonly visible = signal(true);

  // Ограничиваем смену языка примером, чтобы не менять подписи на остальном сайте.
  protected readonly demoInjector = createEnvironmentInjector(
    [provideDsLocale({ locale: this.language })],
    inject(EnvironmentInjector),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.demoInjector.destroy());
  }
}
