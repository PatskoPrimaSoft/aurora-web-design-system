import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  model,
  viewChildren,
} from '@angular/core';
import { DsLocaleService } from '../../locale/locale.service';
import { DsIconComponent } from '../icon/icon.component';

export interface DsChipListItem {
  readonly id: string | number;
  readonly label: string;
  /** Полное доступное имя кнопки удаления, если приложению нужен свой перевод. */
  readonly removeLabel?: string;
}

/** Список значений. Удаление публикует новый массив через itemsChange. */
@Component({
  selector: 'ds-chip-list',
  imports: [DsIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './chip-list.component.html',
  styleUrl: './chip-list.component.css',
  host: { tabindex: '-1' },
})
export class DsChipListComponent {
  readonly items = model<readonly DsChipListItem[]>([]);
  readonly removable = input(false, { transform: booleanAttribute });

  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('removeButton');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly translations = inject(DsLocaleService).translations;

  protected removeLabel(item: DsChipListItem): string {
    return item.removeLabel?.trim() || this.translations().chipList.remove.replaceAll('{{label}}', () => item.label);
  }

  protected remove(item: DsChipListItem, index: number): void {
    const buttons = this.buttons();
    // Move focus before Angular detaches the active button. Stable item IDs keep its neighbour alive.
    if (buttons[index]?.nativeElement === this.host.nativeElement.ownerDocument.activeElement) {
      const neighbour = buttons[index + 1] ?? buttons[index - 1];
      (neighbour?.nativeElement ?? this.host.nativeElement).focus();
    }
    this.items.update(items => items.filter(value => value.id !== item.id));
  }
}
