import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const badgeSnippets = {
  tones: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import { DsBadgeComponent, DsIconComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-badge-tones',
  imports: [DsBadgeComponent, DsIconComponent],
  template: \`
    <div class="row">
      <ds-badge>Черновик</ds-badge>
      <ds-badge tone="info">В работе</ds-badge>
      <ds-badge tone="success"><ds-icon name="check" size="xs" />Готово</ds-badge>
      <ds-badge tone="warning">На проверке</ds-badge>
      <ds-badge tone="danger">Отклонено</ds-badge>
    </div>
  \`,
  styles: \`
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 24px; }
  \`,
})
export class ExampleComponent {}`,
  },
  color: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import { DsBadgeComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-badge-color',
  imports: [DsBadgeComponent],
  template: \`
    <div class="row">
      <ds-badge backgroundColor="#394985">Северная команда</ds-badge>
      <ds-badge backgroundColor="#FAD987">Южная команда</ds-badge>
    </div>
  \`,
  styles: \`
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 24px; }
  \`,
})
export class ExampleComponent {}`,
  },
  counters: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsBadgeComponent, DsButtonComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-badge-counters',
  imports: [DsBadgeComponent, DsButtonComponent],
  template: \`
    <div class="counters">
      <span>Входящие <sup><ds-badge size="sm">{{ unread() }}</ds-badge></sup></span>
      <span class="notification">
        <button dsButton type="button" tone="secondary" icon="notifications"
          [attr.aria-label]="'Прочитать уведомления. Непрочитанных: ' + unread()"
          (click)="unread.set(0)"></button>
        @if (unread()) {
          <ds-badge size="sm" tone="info" aria-hidden="true">{{ unread() }}</ds-badge>
        }
      </span>
      <button dsButton type="button" tone="ghost" (click)="unread.set(unread() + 1)">Добавить уведомление</button>
    </div>
  \`,
  styles: \`
    .counters {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ds-gap-lg);
    }
    .notification {
      position: relative;
      display: inline-flex;
    }
    .notification ds-badge {
      position: absolute;
      inset-block-start: 0;
      inset-inline-end: 0;
      transform: translate(35%, -35%);
      pointer-events: none;
    }
    .notification:dir(rtl) ds-badge {
      transform: translate(-35%, -35%);
    }
  \`,
})
export class ExampleComponent {
  readonly unread = signal(3);
}`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import { DsBadgeComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-badge-usage',
  imports: [DsBadgeComponent],
  template: \`
    <ds-badge tone="success">Согласовано</ds-badge>
  \`,
})
export class ExampleComponent {}`,
  },
} satisfies Record<string, CodeSnippet>;
