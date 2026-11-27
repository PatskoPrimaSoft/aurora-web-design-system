import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const contentSnippets = {
  situations: {
    language: 'typescript',
    code: `import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DsTabPanelComponent, DsTabsComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-content-example',
  imports: [DsTabPanelComponent, DsTabsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <ds-tabs [items]="situations" active="search" aria-label="Ситуация">
      @for (situation of situations; track situation.id) {
        <ds-tab-panel [value]="situation.id">
          <div class="comparison">
            <div>
              <h3>Слишком общее</h3>
              <p>{{ situation.general }}</p>
            </div>
            <div>
              <h3>Понятно, что дальше</h3>
              <p style="font: var(--ds-type-body-strong)">{{ situation.title }}</p>
              <p>{{ situation.advice }}</p>
            </div>
          </div>
        </ds-tab-panel>
      }
    </ds-tabs>
  \`,
  styles: \`
    .comparison {
      margin-top: var(--ds-gap-md);
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--ds-gap-xl);
    }
    .comparison > div {
      min-width: 0;
    }
    @media (max-width: 640px) {
      .comparison {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  \`,
})
export class InterfaceMessagesComponent {
  protected readonly situations = [
    {
      id: 'empty',
      label: 'Нет объектов',
      general: 'Нет данных',
      title: 'Объектов пока нет',
      advice: 'Добавьте первый объект, чтобы начать мониторинг.',
    },
    {
      id: 'search',
      label: 'Ничего не найдено',
      general: 'Нет данных',
      title: 'Объекты не найдены',
      advice: 'Измените запрос или сбросьте фильтры.',
    },
    {
      id: 'error',
      label: 'Ошибка',
      general: 'Произошла ошибка',
      title: 'Не удалось загрузить объекты',
      advice: 'Повторите попытку.',
    },
  ];
}
`,
  },
} satisfies Record<string, CodeSnippet>;
