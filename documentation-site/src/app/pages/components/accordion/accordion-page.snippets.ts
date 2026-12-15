import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const accordionSnippets = {
  single: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import {
  DsExpansionPanelComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-accordion-single',
  imports: [DsExpansionPanelComponent],
  template: \`
    <ds-expansion-panel label="Условия доставки">
      Курьер позвонит за полчаса до приезда. При получении назовите код из сообщения.
    </ds-expansion-panel>
  \`,
})
export class SingleExample {}`,
  },
  group: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import {
  DsAccordionComponent,
  DsExpansionPanelComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-accordion-group',
  imports: [DsAccordionComponent, DsExpansionPanelComponent],
  template: \`
    <ds-accordion>
      <ds-expansion-panel label="1. Погрузка" expanded>
        Минск, склад № 3. Забрать 12 палет к 08:30.
      </ds-expansion-panel>
      <ds-expansion-panel label="2. Остановка в пути">
        Барановичи. Перерыв с 10:30 до 11:00.
      </ds-expansion-panel>
      <ds-expansion-panel label="3. Разгрузка">
        Брест, терминал № 2. Передать груз до 14:00.
      </ds-expansion-panel>
    </ds-accordion>
  \`,
})
export class GroupExample {}`,
  },
  multiple: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import {
  DsAccordionComponent,
  DsButtonComponent,
  DsExpansionPanelComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-accordion-multiple',
  imports: [DsAccordionComponent, DsButtonComponent, DsExpansionPanelComponent],
  template: \`
    <div class="stack">
      <div class="actions">
        <button type="button" dsButton tone="secondary" (click)="trips.openAll()">Развернуть всё</button>
        <button type="button" dsButton tone="secondary" (click)="trips.closeAll()">Свернуть всё</button>
      </div>
      <ds-accordion #trips multiple>
        <ds-expansion-panel label="Минск — Гродно" expanded>278 км · 3 ч 40 мин</ds-expansion-panel>
        <ds-expansion-panel label="Минск — Витебск" expanded>295 км · 4 ч 10 мин</ds-expansion-panel>
        <ds-expansion-panel label="Минск — Могилёв">201 км · 2 ч 50 мин</ds-expansion-panel>
      </ds-accordion>
    </div>
  \`,
  styles: \`
    .stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--ds-gap-md); } .stack > button { justify-self: start; }
    .actions { display: flex; flex-wrap: wrap; gap: var(--ds-gap-sm); }
  \`,
})
export class MultipleExample {}`,
  },
  disabled: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import {
  DsAccordionComponent,
  DsExpansionPanelComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-accordion-disabled',
  imports: [DsAccordionComponent, DsExpansionPanelComponent],
  template: \`
    <ds-accordion multiple>
      <ds-expansion-panel label="Настройки администратора" disabled>
        Управление доступом
      </ds-expansion-panel>
      <ds-expansion-panel label="Правила хранения данных" expanded disabled>
        Сведения о рейсах хранятся 90 дней.
      </ds-expansion-panel>
    </ds-accordion>
  \`,
})
export class DisabledExample {}`,
  },
  header: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsBadgeComponent,
  DsButtonComponent,
  DsExpansionPanelComponent,
  DsIconComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-accordion-header',
  imports: [DsBadgeComponent, DsButtonComponent, DsExpansionPanelComponent, DsIconComponent],
  template: \`
    <ds-expansion-panel>
      <span dsExpansionHeader class="inbox">
        <ds-icon name="mail" />
        Входящие
        <ds-badge [tone]="unread() ? 'info' : 'neutral'">{{ unread() }}</ds-badge>
      </span>
      <div class="stack">
        <span role="status">{{ unread() ? 'Новые сообщения от диспетчера' : 'Все сообщения прочитаны' }}</span>
        <button type="button" dsButton tone="secondary" size="sm" (click)="unread.set(unread() ? 0 : 3)">
          {{ unread() ? 'Прочитать все' : 'Вернуть непрочитанные' }}
        </button>
      </div>
    </ds-expansion-panel>
  \`,
  styles: \`
    .stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--ds-gap-md); } .stack > button { justify-self: start; }
    .inbox { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ds-gap-sm); }
  \`,
})
export class HeaderExample {
  readonly unread = signal(3);
}`,
  },
  form: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsCheckboxComponent,
  DsExpansionPanelComponent,
  DsFormFieldComponent,
  DsInputDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-accordion-form',
  imports: [DsButtonComponent, DsCheckboxComponent, DsExpansionPanelComponent, DsFormFieldComponent, DsInputDirective],
  template: \`
    <div class="stack">
      <button type="button" dsButton tone="secondary" (click)="editing.set(!editing())">
        {{ editing() ? 'Свернуть форму' : 'Открыть форму' }}
      </button>
      <ds-expansion-panel label="Уведомления о рейсе" [(expanded)]="editing">
        <form class="stack" (submit)="$event.preventDefault()">
          <ds-form-field label="Электронная почта" collapseEmptyMessages>
            <input dsInput type="email" name="email" value="mail@example.com" />
          </ds-form-field>
          <ds-checkbox name="delays" label="Сообщать о задержках" checked />
        </form>
      </ds-expansion-panel>
    </div>
  \`,
  styles: \`
    .stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--ds-gap-md); } .stack > button { justify-self: start; }
  \`,
})
export class FormExample {
  readonly editing = signal(true);
}`,
  },
  lazy: {
    language: 'typescript',
    code: `import { Component, viewChild } from '@angular/core';
import {
  DsExpansionContentDirective,
  DsExpansionPanelComponent,
  DsFormFieldComponent,
  DsInputDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-accordion-lazy',
  imports: [DsExpansionContentDirective, DsExpansionPanelComponent, DsFormFieldComponent, DsInputDirective],
  template: \`
    <ds-expansion-panel label="Заметка к рейсу">
      <ng-template dsExpansionContent>
        <ds-form-field label="Комментарий для диспетчера" collapseEmptyMessages>
          <textarea #draft dsInput rows="3" placeholder="Например, уточнить время погрузки"></textarea>
        </ds-form-field>
      </ng-template>
    </ds-expansion-panel>
    <p role="status">{{ draft() ? 'Поле уже создано' : 'Поле ещё не создано' }}</p>
  \`,
})
export class LazyExample {
  readonly draft = viewChild('draft');
}`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import {
  DsAccordionComponent,
  DsExpansionPanelComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-accordion-usage',
  imports: [DsAccordionComponent, DsExpansionPanelComponent],
  template: \`
    <ds-accordion>
      <ds-expansion-panel label="Маршрут" expanded>Минск — Гродно</ds-expansion-panel>
      <ds-expansion-panel label="Груз">Запасные части</ds-expansion-panel>
    </ds-accordion>
  \`,
})
export class UsageExample {}`,
  },
} satisfies Record<string, CodeSnippet>;
