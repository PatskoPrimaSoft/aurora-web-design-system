import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  DsBadgeComponent,
  DsCardComponent,
  DsFormFieldComponent,
  DsInputDirective,
} from '@primasoftllc/design-system/angular';
import { RouterLink } from '@angular/router';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { SiteSettingsService } from '../../../site-settings.service';

@Component({
  selector: 'aurora-overview-page',
  imports: [
    RouterLink,
    ArticleLayoutComponent,
    DsBadgeComponent,
    DsCardComponent,
    DsFormFieldComponent,
    DsInputDirective,
  ],
  templateUrl: './overview-page.component.html',
  styleUrl: './overview-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly query = signal('');
  protected readonly vehicles = [
    { name: 'МАЗ 5440', state: 'Движение', tone: 'success' },
    { name: 'Volvo FH16', state: 'Стоянка', tone: 'neutral' },
    { name: 'Scania R450', state: 'Нет связи', tone: 'danger' },
  ] as const;
  protected readonly matches = computed(() => {
    const query = this.query().trim().toLocaleLowerCase('ru');
    return this.vehicles.filter((vehicle) => vehicle.name.toLocaleLowerCase('ru').includes(query));
  });
}
