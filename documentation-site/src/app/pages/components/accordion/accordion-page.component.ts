import { ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import {
  AuroraScopeDirective,
  DsAccordionComponent,
  DsBadgeComponent,
  DsButtonComponent,
  DsCheckboxComponent,
  DsExpansionContentDirective,
  DsExpansionPanelComponent,
  DsFormFieldComponent,
  DsIconComponent,
  DsInputDirective,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { accordionSnippets } from './accordion-page.snippets';

@Component({
  selector: 'aurora-accordion-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    ExampleBlockComponent,
    AuroraScopeDirective,
    DsAccordionComponent,
    DsBadgeComponent,
    DsButtonComponent,
    DsCheckboxComponent,
    DsExpansionContentDirective,
    DsExpansionPanelComponent,
    DsFormFieldComponent,
    DsIconComponent,
    DsInputDirective,
  ],
  templateUrl: './accordion-page.component.html',
  styleUrl: './accordion-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccordionPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = accordionSnippets;
  protected readonly unread = signal(3);
  protected readonly editing = signal(true);
  protected readonly draft = viewChild('draft');
}
