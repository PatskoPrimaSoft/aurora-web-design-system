import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsFormFieldComponent,
  DsIconComponent,
  DsInputDirective,
  DsPrefixDirective,
  DsSwitchComponent,
  DsTabsComponent,
  DsTabPanelComponent,
} from '@primasoftllc/design-system/angular';
import { RouterLink } from '@angular/router';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { layoutSnippets } from './layout-page.snippets';

@Component({
  selector: 'aurora-layout-page',
  imports: [
    RouterLink,
    ArticleLayoutComponent,
    ExampleBlockComponent,
    CodeBlockComponent,
    DsButtonComponent,
    DsFormFieldComponent,
    DsIconComponent,
    DsInputDirective,
    DsPrefixDirective,
    DsSwitchComponent,
    DsTabsComponent,
    DsTabPanelComponent,
  ],
  templateUrl: './layout-page.component.html',
  styleUrl: './layout-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutPageComponent {
  protected readonly vehicles = [
    { name: 'МАЗ 5440', driver: 'Андрей Иванов', online: true, x: 35, y: 40 },
    { name: 'Volvo FH16', driver: 'Мария Петрова', online: false, x: 70, y: 65 },
    { name: 'Scania R450', driver: 'Иван Сидоров', online: true, x: 60, y: 30 },
  ];
  protected readonly selectedVehicle = signal(this.vehicles[0]);
  protected readonly tableQuery = signal('');
  protected readonly onlineOnly = signal(false);

  protected resetTableFilters(): void {
    this.tableQuery.set('');
    this.onlineOnly.set(false);
  }

  protected readonly filteredVehicles = computed(() => {
    const query = this.tableQuery().trim().toLocaleLowerCase('ru');
    return this.vehicles.filter(
      (vehicle) =>
        (!this.onlineOnly() || vehicle.online) &&
        vehicle.name.toLocaleLowerCase('ru').includes(query),
    );
  });
  protected readonly widthViews = [
    { id: 'form', label: 'Форма' },
    { id: 'map', label: 'Карта' },
  ];
  protected readonly limited = signal(true);
  protected readonly widthGuides = signal(true);
  protected readonly showGuides = signal(false);
  protected readonly showFormGuides = signal(true);
  protected readonly gridColumns = Array.from({ length: 12 }, (_, index) => index);
  protected readonly formSaved = signal(false);
  protected readonly snippets = layoutSnippets;
  protected readonly settings = inject(SiteSettingsService);

  protected saveSettings(event: SubmitEvent): void {
    event.preventDefault();
    this.formSaved.set(true);
  }
}
