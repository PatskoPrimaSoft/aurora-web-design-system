import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DsBadgeComponent } from '@primasoftllc/design-system/angular';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { logoSnippets } from './logo-page.snippets';

@Component({
  selector: 'aurora-logo-page',
  imports: [
    RouterLink,
    ArticleLayoutComponent,
    ExampleBlockComponent,
    CodeBlockComponent,
    DsBadgeComponent,
  ],
  templateUrl: './logo-page.component.html',
  styleUrl: './logo-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoPageComponent {
  protected readonly snippets = logoSnippets;
  protected readonly settings = inject(SiteSettingsService);
}
