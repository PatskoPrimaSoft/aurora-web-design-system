import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DsBadgeComponent, DsCardComponent } from '@primasoftllc/design-system/angular';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { logoSnippets } from './logo-page.snippets';

@Component({
  selector: 'aurora-logo-page',
  imports: [
    RouterLink,
    ArticleLayoutComponent,
    CodeBlockComponent,
    DsBadgeComponent,
    DsCardComponent,
  ],
  templateUrl: './logo-page.component.html',
  styleUrl: './logo-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoPageComponent {
  protected readonly snippets = logoSnippets;
  protected readonly settings = inject(SiteSettingsService);
}
