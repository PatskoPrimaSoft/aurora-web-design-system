import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  DsBadgeComponent,
  DsButtonComponent,
  DsCheckboxComponent,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'aurora-object-settings-example',
  imports: [DsBadgeComponent, DsButtonComponent, DsCheckboxComponent],
  templateUrl: './object-settings-example.component.html',
  styleUrl: './object-settings-example.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ObjectSettingsExampleComponent {
  protected readonly tracks = signal(true);
  protected readonly saved = signal(false);

  protected changeTracks(checked: boolean): void {
    this.tracks.set(checked);
    this.saved.set(false);
  }
}
