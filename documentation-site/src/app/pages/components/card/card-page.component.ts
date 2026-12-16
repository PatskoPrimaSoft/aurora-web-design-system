import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AuroraScopeDirective,
  DsBadgeComponent,
  DsButtonComponent,
  DsCardComponent,
  DsCheckboxComponent,
  DsFormFieldComponent,
  DsInputDirective,
  DsMenuComponent,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { cardSnippets } from './card-page.snippets';

@Component({
  selector: 'aurora-card-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    AuroraScopeDirective,
    DsBadgeComponent,
    DsButtonComponent,
    DsCardComponent,
    DsCheckboxComponent,
    DsFormFieldComponent,
    DsInputDirective,
    DsMenuComponent,
    DsMenuItemDirective,
    DsMenuTriggerDirective,
  ],
  templateUrl: './card-page.component.html',
  styleUrl: './card-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = cardSnippets;
  protected readonly driver = signal('');
  protected readonly saved = signal('Въезд через вторые ворота');
  protected readonly draft = signal(this.saved());
  protected readonly tight = signal(true);
  protected readonly fleet = [
    { label: 'В рейсе', count: 24 },
    { label: 'На базе', count: 8 },
    { label: 'На обслуживании', count: 3 },
  ];
}
