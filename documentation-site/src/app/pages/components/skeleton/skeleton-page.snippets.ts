import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const skeletonSnippets = {
  shapes: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsSkeletonBlockComponent,
  DsSwitchComponent,
  type DsSkeletonRadius,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-skeleton-shapes',
  imports: [DsSkeletonBlockComponent, DsSwitchComponent],
  template: \`
    <ds-switch label="Пульсация" [checked]="animated()" (checkedChange)="animated.set($event)" />
    <div class="shapes">
      @for (radius of radii; track radius) {
        <div class="shape">
          <ds-skeleton-block [width]="radius === 'circle' ? 40 : 64" [height]="40"
            [radius]="radius" [animated]="animated()" />
          <span>{{ radius }}</span>
        </div>
      }
    </div>
  \`,
  styles: \`
    .shapes {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ds-gap-lg);
      margin-top: var(--ds-gap-md);
    }

    .shape {
      display: grid;
      justify-items: center;
      gap: var(--ds-gap-sm);
      font: var(--ds-type-caption);
    }
  \`,
})
export class ShapesExample {
  readonly animated = signal(true);
  readonly radii: DsSkeletonRadius[] = ['xs', 'sm', 'md', 'lg', 'xl', 'pill', 'circle'];
}`,
  },
  profile: {
    language: 'typescript',
    code: `import { NgTemplateOutlet } from '@angular/common';
import { Component, signal } from '@angular/core';
import {
  DsCardComponent,
  DsSkeletonBlockComponent,
  DsSkeletonTextComponent,
  DsSwitchComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-skeleton-profile',
  imports: [NgTemplateOutlet, DsCardComponent, DsSkeletonBlockComponent, DsSkeletonTextComponent, DsSwitchComponent],
  template: \`
    <div class="preview">
      <div class="controls">
        <label class="width">
          Ширина карточки
          <input type="range" min="0" max="100" step="1" [value]="scale()" #slider
            (input)="scale.set(slider.valueAsNumber)" />
        </label>
        <ds-switch label="Показать данные" [checked]="ready()" (checkedChange)="ready.set($event)" />
      </div>
      <ds-card class="profile" [style.--scale]="scale() / 100">
        <div class="person" [attr.aria-busy]="!ready()">
          @if (ready()) {
            <span class="avatar" aria-hidden="true">АО</span>
            <strong class="name">Орлова Анна Александровна</strong>
            <div class="bio">{{ biography }}</div>
          } @else {
            <ng-container [ngTemplateOutlet]="placeholder" />
          }
        </div>
      </ds-card>
      <div role="status" class="message">
        {{ ready() ? 'Карточка загружена.' : 'Загрузка карточки…' }}
      </div>
    </div>

    <ng-template #placeholder>
      <ds-skeleton-block class="avatar" [width]="56" [height]="56" radius="circle" />
      <ds-skeleton-text class="name" width="70%" />
      <ds-skeleton-text class="bio" [rows]="5" />
    </ng-template>
  \`,
  styles: \`
    .preview {
      max-width: 560px;
      margin-inline: auto;
      container-type: inline-size;
    }

    .controls {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--ds-gap-md);
      margin-bottom: var(--ds-gap-md);
    }

    .width {
      flex: 1 1 200px;
      display: grid;
      gap: var(--ds-gap-xs);
    }

    .width input {
      width: 100%;
      margin: 0;
      accent-color: var(--ds-brand);
    }

    .width input:focus-visible {
      outline: var(--ds-focus-width) solid var(--ds-focus-color);
      outline-offset: var(--ds-focus-offset);
    }

    .profile {
      container-type: inline-size;
      width: min(100%, calc(312px + (100% - 312px) * var(--scale)));
      margin-inline: auto;
    }

    @container (max-width: 312px) {
      .width {
        display: none;
      }
    }

    .person {
      display: grid;
      grid-template-columns: 56px minmax(0, 1fr);
      grid-template-areas: 'photo name' 'photo bio';
      gap: var(--ds-gap-sm) var(--ds-gap-md);
      overflow-wrap: anywhere;
    }

    .avatar {
      grid-area: photo;
    }

    span.avatar {
      display: grid;
      place-items: center;
      width: 56px;
      height: 56px;
      border-radius: var(--ds-radius-circle);
      background: var(--ds-surface-active);
      font: var(--ds-type-section);
    }

    .name {
      grid-area: name;
      font: var(--ds-type-section);
    }

    .bio {
      grid-area: bio;
      font: var(--ds-type-body);
    }

    @container (max-width: 400px) {
      .person {
        grid-template-areas: 'photo name' 'bio bio';
        align-items: center;
      }
    }

    @container (max-width: 240px) {
      .person {
        grid-template-columns: minmax(0, 1fr);
        grid-template-areas: 'photo' 'name' 'bio';
      }
    }

    .message {
      margin-top: var(--ds-gap-sm);
      color: var(--ds-fg-muted);
      font: var(--ds-type-caption);
    }
  \`,
})
export class ProfileExample {
  readonly scale = signal(100);
  readonly ready = signal(false);
  readonly biography =
    'Работаю диспетчером в Минске. Слежу за движением машин, помогаю водителям выбрать ' +
    'маршрут и предупреждаю клиентов о задержках. В свободное время изучаю старые карты ' +
    'городов и собираю истории о том, как менялись улицы. По выходным люблю кататься ' +
    'на велосипеде вдоль Свислочи.';
}`,
  },
  table: {
    language: 'typescript',
    code: `import { Component, DestroyRef, inject, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsSkeletonBlockComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-skeleton-table',
  imports: [DsButtonComponent, DsSkeletonBlockComponent],
  template: \`
    <button dsButton tone="secondary" [attr.aria-disabled]="loading()" (click)="reload()">
      Повторить загрузку
    </button>
    <table class="trips" aria-label="Рейсы" [attr.aria-busy]="loading()">
      <thead>
        <tr><th scope="col">Объект</th><th scope="col">Маршрут</th></tr>
      </thead>
      <tbody>
        @for (trip of trips; track trip.vehicle) {
          <tr>
            @if (loading()) {
              <td><ds-skeleton-block width="65%" [animated]="false" /></td>
              <td><ds-skeleton-block width="90%" [animated]="false" /></td>
            } @else {
              <td>{{ trip.vehicle }}</td>
              <td>{{ trip.route }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
    <div role="status" class="message">
      {{ loading() ? 'Загрузка рейсов…' : 'Загружено рейсов: ' + trips.length }}
    </div>
  \`,
  styles: \`
    .trips {
      margin-top: var(--ds-gap-md);
      table-layout: fixed;
      width: 100%;
      border-collapse: collapse;
      font: var(--ds-type-body);
    }

    .trips th,
    .trips td {
      height: 1lh;
      padding: var(--ds-cell-pad-y) var(--ds-cell-pad-x);
      box-sizing: content-box;
      border-bottom: var(--ds-border-width) solid var(--ds-divider);
      text-align: start;
      overflow-wrap: anywhere;
    }

    .trips th {
      font: var(--ds-type-body-strong);
      background: var(--ds-bg);
    }

    .message {
      margin-top: var(--ds-gap-sm);
      color: var(--ds-fg-muted);
      font: var(--ds-type-caption);
    }
  \`,
})
export class TableExample {
  readonly loading = signal(false);
  readonly trips = [
    { vehicle: 'МАЗ 5440', route: 'Минск — Брест' },
    { vehicle: 'Volvo FH16', route: 'Гродно — Лида' },
    { vehicle: 'Scania R450', route: 'Орша — Минск' },
  ];

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  reload(): void {
    if (this.loading()) return;
    this.loading.set(true);
    this.timer = setTimeout(() => this.loading.set(false), 2000);
  }
}`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component, input } from '@angular/core';
import { DsSkeletonTextComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-skeleton-usage',
  imports: [DsSkeletonTextComponent],
  template: \`
    <div [attr.aria-busy]="loading()">
      @if (loading()) {
        <ds-skeleton-text [rows]="3" />
      } @else {
        <p>{{ description() }}</p>
      }
    </div>
    <span role="status">{{ loading() ? 'Загрузка описания…' : '' }}</span>
  \`,
})
export class UsageExample {
  readonly loading = input(false);
  readonly description = input('');
}`,
  },
} satisfies Record<string, CodeSnippet>;
