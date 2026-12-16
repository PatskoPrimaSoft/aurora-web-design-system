import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { AuroraScopeDirective, DsCardComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'card-demo',
  imports: [AuroraScopeDirective, DsCardComponent],
  template: `
    <ds-card auroraScope density="cozy" [tightPadding]="tight()">
      <button type="button" (click)="tight.set(!tight())">Изменить отступ</button>
    </ds-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardDemo {
  readonly tight = signal(false);
}
