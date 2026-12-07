import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const bannerSnippets = {
  tones: {
    language: 'html',
    code: `<ds-banner message="Изменения вступят в силу со следующего рейса." />
<ds-banner tone="success" title="Отчёт готов" message="Данные за выбранный период доступны для скачивания." />
<ds-banner tone="warning" message="До окончания смены осталось 15 минут." />
<ds-banner tone="danger" message="Не удалось загрузить список объектов." />`,
  },
  actions: {
    language: 'typescript',
    code: `import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { DsBannerComponent, DsButtonComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-banner-example',
  imports: [DsBannerComponent, DsButtonComponent],
  template: \`
    <button #period dsButton type="button" tone="secondary" (click)="days.set(365)">Выбрать год</button>
    <p>Период отчёта: {{ days() }} дней</p>
    @if (days() > 90) {
      <ds-banner tone="warning" title="Период длиннее срока хранения" message="Доступны данные за последние 90 дней.">
        <button dsButton type="button" tone="secondary" size="sm" (click)="days.set(90); periodButton().nativeElement.focus()">Выбрать 90 дней</button>
      </ds-banner>
    }
  \`,
})
export class BannerExample {
  readonly days = signal(365);
  readonly periodButton = viewChild.required<DsButtonComponent, ElementRef<HTMLButtonElement>>('period', { read: ElementRef });
}`,
  },
  custom: {
    language: 'html',
    code: `<ds-banner title="Расписание обработки">
  <ul>
    <li>В будни — с 09:00 до 18:00.</li>
    <li>В выходные — по дежурному графику.</li>
  </ul>
</ds-banner>`,
  },
  dismiss: {
    language: 'typescript',
    code: `import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { DsBannerComponent, DsButtonComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-banner-example',
  imports: [DsBannerComponent, DsButtonComponent],
  template: \`
    <button #show dsButton type="button" tone="secondary" (click)="shown.set(true)">Показать сообщение</button>
    @if (shown()) {
      <ds-banner title="Обновление карты" message="Для карты доступны новые слои." closable closeLabel="Скрыть сообщение о слоях"
        (closeRequested)="shown.set(false); showButton().nativeElement.focus()" />
    }
  \`,
})
export class BannerExample {
  readonly shown = signal(true);
  readonly showButton = viewChild.required<DsButtonComponent, ElementRef<HTMLButtonElement>>('show', { read: ElementRef });
}`,
  },
  announce: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsBannerComponent, DsButtonComponent, DsRadioGroupComponent, type DsBannerAnnouncement } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-banner-example',
  imports: [DsBannerComponent, DsButtonComponent, DsRadioGroupComponent],
  template: \`
    <ds-radio-group label="Озвучивание" [options]="modes" orientation="horizontal" [value]="mode()" (valueChange)="setMode($event)" />
    <button dsButton type="button" tone="secondary" (click)="offline.set(!offline())">
      {{ offline() ? 'Восстановить соединение' : 'Прервать соединение' }}
    </button>
    <ds-banner [announcement]="mode()" [tone]="offline() ? 'danger' : 'success'"
      [message]="offline() ? 'Соединение потеряно. Данные не обновляются.' : 'Соединение установлено. Данные обновляются.'" />
  \`,
})
export class BannerExample {
  readonly modes = [
    { value: 'off', label: 'Без объявления' },
    { value: 'polite', label: 'Обычное' },
    { value: 'assertive', label: 'Срочное' },
  ];
  readonly mode = signal<DsBannerAnnouncement>('polite');
  readonly offline = signal(false);

  setMode(value: string): void {
    if (value === 'off' || value === 'polite' || value === 'assertive') this.mode.set(value);
  }
}`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import { DsBannerComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-report',
  imports: [DsBannerComponent],
  template: '<ds-banner tone="success" message="Отчёт доступен для скачивания." />',
})
export class Report {}`,
  },
} satisfies Record<string, CodeSnippet>;
