import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const tooltipSnippets = {
  usage: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import { DsTooltipDirective } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-export-link',
  imports: [DsTooltipDirective],
  template: '<a href="/export" dsTooltip="Скачать отчёт в CSV">Экспорт</a>',
})
export class ExportLink {}`,
  },
  button: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsButtonComponent, DsTooltipDirective } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-save-view',
  imports: [DsButtonComponent, DsTooltipDirective],
  template: \`
    <button dsButton tone="secondary" dsTooltip="Сохранить набор столбцов для следующих сеансов"
      (click)="saved.set(true)">Запомнить вид</button>
    <p role="status">{{ saved() ? 'Вид сохранён' : 'Текущий вид ещё не сохранён' }}</p>
  \`,
})
export class SaveView {
  readonly saved = signal(false);
}`,
  },
  icon: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsButtonComponent, DsTooltipDirective } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-zoom',
  imports: [DsButtonComponent, DsTooltipDirective],
  template: \`
    <button dsButton icon="zoom_in" aria-label="Увеличить масштаб"
      dsTooltip="Увеличить на 25 процентных пунктов" (click)="zoom.set(zoom() + 25)"></button>
    <p role="status">Масштаб: {{ zoom() }}%</p>
  \`,
})
export class Zoom {
  readonly zoom = signal(100);
}`,
  },
  placement: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsFormFieldComponent, DsSelectComponent, DsTooltipDirective,
  type DsSelectOption, type DsTooltipPlacement,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-focus-link',
  imports: [DsFormFieldComponent, DsSelectComponent, DsTooltipDirective],
  template: \`
    <div class="placement">
      <ds-form-field label="Сторона показа" collapseEmptyMessage>
        <ds-select [options]="sides" [value]="side()" (valueChange)="side.set($event)" />
      </ds-form-field>
      <a href="/foundations/focus" dsTooltip="Как проверить порядок перехода клавишей Tab"
        [dsTooltipPlacement]="side()">Правила фокуса</a>
    </div>
  \`,
  styles: \`
    .placement { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--ds-gap-lg); }
    ds-form-field { width: min(100%, 208px); }
    a { margin-inline-start: auto; }
  \`,
})
export class FocusLink {
  readonly side = signal<DsTooltipPlacement>('right');
  readonly sides: DsSelectOption<DsTooltipPlacement>[] = [
    { id: 'top', label: 'Сверху' }, { id: 'bottom', label: 'Снизу' },
    { id: 'left', label: 'Слева' }, { id: 'right', label: 'Справа' },
  ];
}`,
  },
} satisfies Record<string, CodeSnippet>;
