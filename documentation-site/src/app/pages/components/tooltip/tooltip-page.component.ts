import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AuroraScopeDirective,
  DsButtonComponent,
  DsFormFieldComponent,
  DsSelectComponent,
  DsTooltipDirective,
  type DsSelectOption,
  type DsTooltipPlacement,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { tooltipSnippets } from './tooltip-page.snippets';

@Component({
  selector: 'aurora-tooltip-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    ExampleBlockComponent,
    AuroraScopeDirective,
    DsButtonComponent,
    DsFormFieldComponent,
    DsSelectComponent,
    DsTooltipDirective,
    RouterLink,
  ],
  templateUrl: './tooltip-page.component.html',
  styleUrl: './tooltip-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TooltipPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = tooltipSnippets;
  protected readonly saved = signal(false);
  protected readonly zoom = signal(100);
  protected readonly side = signal<DsTooltipPlacement>('right');
  protected readonly sides: DsSelectOption<DsTooltipPlacement>[] = [
    { id: 'top', label: 'Сверху' },
    { id: 'bottom', label: 'Снизу' },
    { id: 'left', label: 'Слева' },
    { id: 'right', label: 'Справа' },
  ];
}
