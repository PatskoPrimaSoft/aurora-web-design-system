import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AuroraScopeDirective,
  DsBadgeComponent,
  DsButtonComponent,
  DsIconComponent,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { badgeSnippets } from './badge-page.snippets';

@Component({
  selector: 'aurora-badge-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    ExampleBlockComponent,
    AuroraScopeDirective,
    DsBadgeComponent,
    DsButtonComponent,
    DsIconComponent,
  ],
  templateUrl: './badge-page.component.html',
  styleUrl: './badge-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgePageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = badgeSnippets;
  protected readonly unread = signal(3);
}
