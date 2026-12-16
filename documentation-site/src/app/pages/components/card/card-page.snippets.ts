import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const cardSnippets = {
  basic: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import { DsCardComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-card-basic',
  imports: [DsCardComponent],
  template: \`
    <ds-card>
      <h4>Условия доставки</h4>
      <p class="details">Курьер позвонит за полчаса до приезда. При получении назовите код из сообщения.</p>
    </ds-card>
  \`,
  styles: \`
    h4 {
      margin: 0;
      color: var(--ds-fg-strong);
      font: var(--ds-type-section);
    }

    .details {
      margin: var(--ds-gap-sm) 0 0;
      color: var(--ds-fg-muted);
    }
  \`,
})
export class BasicExample {}`,
  },
  actions: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsBadgeComponent,
  DsButtonComponent,
  DsCardComponent,
  DsMenuComponent,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-card-actions',
  imports: [
    DsBadgeComponent,
    DsButtonComponent,
    DsCardComponent,
    DsMenuComponent,
    DsMenuItemDirective,
    DsMenuTriggerDirective,
  ],
  template: \`
    <ds-card>
      <div class="controls heading">
        <div class="controls">
          <h4>МАЗ 5440</h4>
          <ds-badge tone="success">На связи</ds-badge>
        </div>
        <button dsButton tone="secondary" iconRight="expand_more" [dsMenuTrigger]="drivers">
          Назначить водителя
        </button>
      </div>
      <ds-menu #drivers>
        <button type="button" ds-menu-item (click)="driver.set('Андрей Иванов')">Андрей Иванов</button>
        <button type="button" ds-menu-item (click)="driver.set('Елена Орлова')">Елена Орлова</button>
      </ds-menu>
      <p class="details" role="status">{{ driver() ? 'За рулём ' + driver() : 'Водитель не назначен' }}</p>
    </ds-card>
  \`,
  styles: \`
    h4 {
      margin: 0;
      color: var(--ds-fg-strong);
      font: var(--ds-type-section);
    }

    .details {
      margin: var(--ds-gap-sm) 0 0;
      color: var(--ds-fg-muted);
    }

    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ds-gap-sm);
    }

    .heading {
      justify-content: space-between;
    }
  \`,
})
export class ActionsExample {
  readonly driver = signal('');
}`,
  },
  form: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsCardComponent,
  DsFormFieldComponent,
  DsInputDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-card-form',
  imports: [
    DsButtonComponent,
    DsCardComponent,
    DsFormFieldComponent,
    DsInputDirective,
  ],
  template: \`
    <ds-card>
      <form class="stack" (submit)="$event.preventDefault(); saved.set(draft())">
        <ds-form-field label="Примечание к заказу" collapseEmptyMessages>
          <input dsInput #note [value]="draft()" (input)="draft.set(note.value)" />
        </ds-form-field>
        <div class="controls">
          <button dsButton type="submit" [disabled]="draft() === saved()">Сохранить</button>
          <button dsButton tone="secondary" [disabled]="draft() === saved()" (click)="draft.set(saved())">
            Отменить
          </button>
          <span role="status">{{ draft() === saved() ? 'Изменений нет' : 'Есть несохранённые изменения' }}</span>
        </div>
      </form>
    </ds-card>
  \`,
  styles: \`
    .stack {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--ds-gap-md);
    }

    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ds-gap-sm);
    }
  \`,
})
export class FormExample {
  readonly saved = signal('Въезд через вторые ворота');
  readonly draft = signal(this.saved());
}`,
  },
  padding: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsCardComponent,
  DsCheckboxComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-card-padding',
  imports: [DsCardComponent, DsCheckboxComponent],
  template: \`
    <div class="stack">
      <ds-checkbox label="Уменьшить отступ" [checked]="tight()" (checkedChange)="tight.set($event)" />
      <ds-card [tightPadding]="tight()">
        <div class="trips" role="region" aria-label="Ближайшие рейсы" tabindex="0">
          <table>
            <thead>
              <tr>
                <th scope="col">Рейс</th>
                <th scope="col">Маршрут</th>
                <th scope="col">Водитель</th>
                <th scope="col">Отправление</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>184</td><td>Минск — Брест</td><td>Андрей Иванов</td><td>08:30</td></tr>
              <tr><td>215</td><td>Минск — Гродно</td><td>Елена Орлова</td><td>09:15</td></tr>
              <tr><td>306</td><td>Минск — Могилёв</td><td>Олег Ковалёв</td><td>10:00</td></tr>
            </tbody>
          </table>
        </div>
      </ds-card>
    </div>
  \`,
  styles: \`
    .stack {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--ds-gap-md);
    }

    .trips {
      overflow-x: auto;
    }

    .trips:focus-visible {
      outline: var(--ds-focus-width) solid var(--ds-focus-color);
      outline-offset: var(--ds-focus-offset);
    }

    .trips table {
      width: 100%;
      border-collapse: collapse;
      text-align: start;
      white-space: nowrap;
    }

    .trips th,
    .trips td {
      text-align: start;
      padding: var(--ds-cell-pad-y) var(--ds-cell-pad-x);
      border-bottom: var(--ds-border-width) solid var(--ds-divider);
    }

    .trips th {
      font: var(--ds-type-body-strong);
      background: var(--ds-bg);
    }

    .trips tr:last-child td {
      border-bottom: 0;
    }
  \`,
})
export class PaddingExample {
  readonly tight = signal(true);
}`,
  },
  grid: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import { DsCardComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-card-grid',
  imports: [DsCardComponent],
  template: \`
    <div class="fleet">
      @for (group of fleet; track group.label) {
        <ds-card>
          {{ group.label }}
          <strong>{{ group.count }}</strong>
        </ds-card>
      }
    </div>
  \`,
  styles: \`
    .fleet {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
      gap: var(--ds-gap-md);
    }

    .fleet strong {
      display: block;
      margin-top: var(--ds-gap-xs);
      color: var(--ds-fg-strong);
      font: var(--ds-type-title);
    }
  \`,
})
export class GridExample {
  readonly fleet = [
    { label: 'В рейсе', count: 24 },
    { label: 'На базе', count: 8 },
    { label: 'На обслуживании', count: 3 },
  ];
}`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import { DsCardComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-card-usage',
  imports: [DsCardComponent],
  template: \`
    <ds-card tightPadding>
      <strong>Ближайшая остановка</strong>
      <div>Барановичи, склад № 2</div>
    </ds-card>
  \`,
})
export class UsageExample {}`,
  },
} satisfies Record<string, CodeSnippet>;
