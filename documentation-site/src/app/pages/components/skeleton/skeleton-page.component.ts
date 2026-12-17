import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AuroraScopeDirective,
  DsButtonComponent,
  DsCardComponent,
  DsSkeletonBlockComponent,
  DsSkeletonTextComponent,
  DsSwitchComponent,
  type DsSkeletonRadius,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { skeletonSnippets } from './skeleton-page.snippets';

@Component({
  selector: 'aurora-skeleton-page',
  imports: [
    NgTemplateOutlet,
    RouterLink,
    ArticleLayoutComponent,
    CodeBlockComponent,
    AuroraScopeDirective,
    DsButtonComponent,
    DsCardComponent,
    DsSkeletonBlockComponent,
    DsSkeletonTextComponent,
    DsSwitchComponent,
  ],
  templateUrl: './skeleton-page.component.html',
  styleUrl: './skeleton-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = skeletonSnippets;
  protected readonly animated = signal(true);
  protected readonly radii: DsSkeletonRadius[] = ['xs', 'sm', 'md', 'lg', 'xl', 'pill', 'circle'];
  protected readonly scale = signal(100);
  protected readonly ready = signal(false);
  protected readonly biography =
    'Работаю диспетчером в Минске. Слежу за движением машин, помогаю водителям выбрать ' +
    'маршрут и предупреждаю клиентов о задержках. В свободное время изучаю старые карты ' +
    'городов и собираю истории о том, как менялись улицы. По выходным люблю кататься ' +
    'на велосипеде вдоль Свислочи.';
  protected readonly loading = signal(false);
  protected readonly trips = [
    { vehicle: 'МАЗ 5440', route: 'Минск — Брест' },
    { vehicle: 'Volvo FH16', route: 'Гродно — Лида' },
    { vehicle: 'Scania R450', route: 'Орша — Минск' },
  ];

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected reload(): void {
    if (this.loading()) return;
    this.loading.set(true);
    this.timer = setTimeout(() => this.loading.set(false), 2000);
  }
}
