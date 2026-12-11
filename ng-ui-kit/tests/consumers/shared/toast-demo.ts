import { Component, inject } from '@angular/core';
import { DsToastService } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'toast-demo',
  template: `<button (click)="notify()">Отправить уведомление</button>`,
})
export class ToastDemo {
  private readonly toast = inject(DsToastService);

  notify(): void {
    this.toast.show('Отчёт готов.', { tone: 'success', durationMs: 0 });
  }
}
