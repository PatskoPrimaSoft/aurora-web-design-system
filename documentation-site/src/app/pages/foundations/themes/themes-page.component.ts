import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  afterRenderEffect,
  ElementRef,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { DsBadgeComponent, DsButtonComponent } from '@primasoftllc/design-system/angular';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ObjectSettingsExampleComponent } from '../../../shared/object-settings-example/object-settings-example.component';
import { objectSettingsSnippets } from '../../../shared/object-settings-example/object-settings.snippets';
import { themeRoles } from '../../../data/reference-samples';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';

@Component({
  selector: 'aurora-themes-page',
  imports: [
    RouterLink,
    ArticleLayoutComponent,
    ExampleBlockComponent,
    CodeBlockComponent,
    ObjectSettingsExampleComponent,
    DsBadgeComponent,
    DsButtonComponent,
  ],
  templateUrl: './themes-page.component.html',
  styleUrl: './themes-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemesPageComponent {
  protected readonly roles = themeRoles;
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = objectSettingsSnippets('themes');
  protected readonly brands = ['DEFAULT', 'RED2'] as const;
  protected readonly saved = { DEFAULT: signal(false), RED2: signal(false) };
  private readonly tokenRows = viewChildren<ElementRef<HTMLElement>>('tokenRow');
  protected readonly tokenValues = signal<Record<string, string>>({});
  constructor() {
    afterRenderEffect(() => {
      this.settings.theme();
      this.settings.appearance();
      this.settings.density();
      const values: Record<string, string> = {};
      for (const row of this.tokenRows()) {
        const token = row.nativeElement.dataset['token']!;
        values[token] = getComputedStyle(row.nativeElement).getPropertyValue(token).trim();
      }
      this.tokenValues.set(values);
    });
  }
}
