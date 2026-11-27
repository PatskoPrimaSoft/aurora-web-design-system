import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const focusSnippets = {
  form: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  DsFormFieldComponent,
  DsInputDirective,
  DsButtonComponent,
  DsCheckboxComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-focus-example',
  imports: [DsFormFieldComponent, DsInputDirective, DsButtonComponent, DsCheckboxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <form
      class="field-demo"
      (submit)="$event.preventDefault(); message.set('Настройки сохранены.')">
      <ds-form-field label="Название объекта">
        <input dsInput [value]="name()" (input)="name.set($any($event.target).value)" />
      </ds-form-field>
      <ds-checkbox
        label="Показывать названия"
        [checked]="checked()"
        (checkedChange)="checked.set($event)"></ds-checkbox>
      <div class="field-actions">
        <button dsButton type="submit">Сохранить</button>
        <button dsButton tone="secondary" (click)="reset()">Отмена</button>
        <button dsButton disabled>Недоступно</button>
      </div>
      <p role="status">{{ message() }}</p>
    </form>
  \`,
  styles: \`
    .field-demo {
      display: grid;
      gap: var(--ds-gap-md);
      max-width: 480px;
    }
    .field-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ds-gap-sm);
      margin-bottom: var(--ds-gap-md);
    }
    .field-demo h3,
    .field-demo p {
      margin: 0;
    }
  \`,
})
export class FocusExampleComponent {
  protected readonly name = signal('МАЗ 5440');
  protected readonly checked = signal(false);
  protected readonly message = signal('Изменения ещё не сохранены.');
  protected reset(): void {
    this.name.set('МАЗ 5440');
    this.checked.set(false);
    this.message.set('Изменения отменены.');
  }
}
`,
  },
  navigation: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsMenuComponent,
  DsMenuItemDirective,
  DsMenuTriggerDirective,
  DsTabPanelComponent,
  DsTabsComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-focus-navigation',
  imports: [
    DsButtonComponent,
    DsMenuComponent,
    DsMenuItemDirective,
    DsMenuTriggerDirective,
    DsTabPanelComponent,
    DsTabsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <div class="navigation-demo">
      <ds-tabs [items]="views" aria-label="Представление">
        <ds-tab-panel value="objects">Объект МАЗ 5440</ds-tab-panel>
        <ds-tab-panel value="events">Последнее сообщение — 14:32</ds-tab-panel>
      </ds-tabs>
      <div>
        <button dsButton tone="secondary" [dsMenuTrigger]="actions">Действия</button>
        <ds-menu #actions>
          <button ds-menu-item (click)="actionMessage.set('Выбран экспорт.')">Экспортировать</button>
          <button ds-menu-item (click)="actionMessage.set('Выбрано копирование.')">Копировать</button>
        </ds-menu>
      </div>
      <p role="status">{{ actionMessage() }}</p>
    </div>
  \`,
  styles: \`
    .navigation-demo {
      display: grid;
      gap: var(--ds-gap-md);
    }
    .navigation-demo ds-tab-panel {
      padding-top: var(--ds-gap-md);
    }
    .navigation-demo p {
      margin: 0;
    }
  \`,
})
export class FocusNavigationComponent {
  protected readonly views = [
    { id: 'objects', label: 'Объекты' },
    { id: 'events', label: 'События' },
  ];
  protected readonly actionMessage = signal('Выберите действие в меню.');
}`,
  },
} satisfies Record<string, CodeSnippet>;
