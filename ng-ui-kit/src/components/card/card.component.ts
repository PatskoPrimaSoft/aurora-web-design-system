import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Поверхность для связанного содержимого. Раскладку и действия задаёт приложение. */
@Component({
  selector: 'ds-card',
  template: '<ng-content />',
  styleUrl: './card.component.css',
  host: { '[class.ds-card-tight]': 'tightPadding()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DsCardComponent {
  readonly tightPadding = input(false, { transform: booleanAttribute });
}
