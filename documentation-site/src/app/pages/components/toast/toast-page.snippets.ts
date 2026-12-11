import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const toastSnippets = {
  tones: {
    language: 'typescript',
    code: `import { Component, inject } from '@angular/core';
import { DsButtonComponent, DsToastService } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-toast-tones',
  imports: [DsButtonComponent],
  template: \`
    <button dsButton (click)="toast.show('Доступна новая версия отчёта.')">Сообщить об обновлении</button>
    <button dsButton (click)="toast.show('Настройки сохранены.', {tone: 'success'})">Подтвердить сохранение</button>
    <button dsButton (click)="toast.show('До окончания смены осталось 15 минут.', {tone: 'warning'})">Предупредить о сроке</button>
    <button dsButton (click)="toast.show('Не удалось отправить отчёт. Повторите отправку.', {tone: 'danger'})">Показать ошибку</button>
  \`,
})
export class ToastTones { readonly toast = inject(DsToastService); }`,
  },
  queue: {
    language: 'typescript',
    code: `import { Component, inject } from '@angular/core';
import { DsButtonComponent, DsToastService } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-toast-queue',
  imports: [DsButtonComponent],
  template: \`<button dsButton (click)="sendBatch()">Добавить три уведомления в очередь</button>\`,
})
export class ToastQueue {
  private readonly toast = inject(DsToastService);

  sendBatch(): void {
    const layout = { maxVisible: 3, position: { vertical: 'top', horizontal: 'right' } } as const;
    this.toast.show('Маршрут сохранён.', { ...layout, tone: 'success' });
    this.toast.show('В отчёте есть пропуски.', { ...layout, tone: 'warning' });
    this.toast.show('Не удалось обновить расписание.', { ...layout, tone: 'danger' });
  }
}`,
  },
  duration: {
    language: 'typescript',
    code: `import { Component, inject, signal } from '@angular/core';
import {
  DsButtonComponent, DsFormFieldComponent, DsInputDirective, DsSelectComponent,
  DsToastService, type DsToastTone,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-toast-editor',
  imports: [DsButtonComponent, DsFormFieldComponent, DsInputDirective, DsSelectComponent],
  template: \`
    <form (submit)="$event.preventDefault(); toast.show(message.value, {
      tone: tone(), durationMs: duration.value === '' ? undefined : duration.valueAsNumber
    })">
      <ds-form-field label="Текст сообщения" collapseEmptyMessages>
        <input dsInput #message required pattern=".*\\\\S.*" value="Отчёт готов." />
      </ds-form-field>
      <ds-form-field label="Тон" collapseEmptyMessages>
        <ds-select [options]="tones" [(value)]="tone" />
      </ds-form-field>
      <ds-form-field label="Время показа, мс" collapseEmptyMessages>
        <input dsInput #duration type="number" min="0" step="1" placeholder="3000" />
      </ds-form-field>
      <button dsButton type="submit">Показать уведомление</button>
    </form>
  \`,
})
export class ToastEditor {
  readonly toast = inject(DsToastService);
  readonly tone = signal<DsToastTone>('info');
  readonly tones = (['info', 'success', 'warning', 'danger'] as const).map(id => ({ id, label: id }));
}`,
  },
  dialog: {
    language: 'typescript',
    code: `import { Component, inject } from '@angular/core';
import { DsToastService } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-report-dialog',
  template: \`
    <button (click)="dialog.showModal()">Открыть диалог</button>
    <dialog #dialog aria-label="Рассылка отчёта">
      <button (click)="toast.show('Отчёт отправлен.', { tone: 'success' })">Отправить отчёт</button>
      <button (click)="dialog.close()">Закрыть диалог</button>
    </dialog>
  \`,
})
export class ReportDialog { readonly toast = inject(DsToastService); }`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component, inject, type ApplicationConfig } from '@angular/core';
import { DsButtonComponent, DsToastService, provideDsToast } from '@primasoftllc/design-system/angular';

export const appConfig: ApplicationConfig = {
  providers: [provideDsToast()],
};

@Component({
  selector: 'app-copy',
  imports: [DsButtonComponent],
  template: \`<button dsButton (click)="copy()">Скопировать ссылку</button>\`,
})
export class CopyLink {
  private readonly toast = inject(DsToastService);

  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(location.href);
      this.toast.show('Ссылка скопирована.', { tone: 'success' });
    } catch {
      this.toast.show('Не удалось скопировать ссылку.', { tone: 'danger', durationMs: 0 });
    }
  }
}`,
  },
} satisfies Record<string, CodeSnippet>;
