import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  DsBadgeComponent,
  DsCardComponent,
  DsFormFieldComponent,
  DsInputDirective,
} from '@primasoftllc/design-system/angular';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ObjectSettingsExampleComponent } from '../../../shared/object-settings-example/object-settings-example.component';
import { objectSettingsSnippets } from '../../../shared/object-settings-example/object-settings.snippets';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { SiteSettingsService } from '../../../site-settings.service';

@Component({
  selector: 'aurora-appearance-page',
  imports: [
    RouterLink,
    ArticleLayoutComponent,
    CodeBlockComponent,
    ObjectSettingsExampleComponent,
    DsBadgeComponent,
    DsCardComponent,
    DsFormFieldComponent,
    DsInputDirective,
  ],
  templateUrl: './appearance-page.component.html',
  styleUrl: './appearance-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppearancePageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = objectSettingsSnippets('appearance');
  protected readonly modes = ['light', 'dark'] as const;
  protected readonly route = signal('Минск — Брест');
}
