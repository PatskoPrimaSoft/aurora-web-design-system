import {
  booleanAttribute, ChangeDetectionStrategy, Component, computed, ElementRef, inject, input,
  output, signal, viewChild,
} from '@angular/core';
import { DsLocaleService } from '../../locale/locale.service';
import { DsIconComponent } from '../icon/icon.component';
import { type DsFileRejection, fileLimit, FilePickerController } from './file-picker.controller';

/** Выбор с устройства или перетаскиванием. Список файлов и ошибки ведёт приложение. */
@Component({
  selector: 'ds-file-dropzone',
  imports: [DsIconComponent],
  templateUrl: './file-dropzone.component.html',
  styleUrl: './file-dropzone.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(dragover)': 'dragOver($event)',
    '(dragleave)': 'dragging.set(false)',
    '(drop)': 'drop($event)',
  },
})
export class DsFileDropzoneComponent {
  readonly accept = input('');
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly maxFiles = input(undefined, { transform: fileLimit });
  readonly maxFileSize = input(undefined, { transform: fileLimit });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly filesSelected = output<readonly File[]>();
  readonly filesRejected = output<readonly DsFileRejection[]>();

  private readonly locale = inject(DsLocaleService);
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('button');
  protected readonly labels = computed(() => this.locale.translations().filePicker);
  protected readonly dragging = signal(false);
  protected readonly picker = new FilePickerController(this, () => this.button().nativeElement);

  protected dragOver(event: DragEvent): void {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    const disabled = this.picker.disabled();
    event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
    this.dragging.set(!disabled);
  }

  protected drop(event: DragEvent): void {
    this.dragging.set(false);
    if (!event.dataTransfer?.files.length) return;
    event.preventDefault();
    this.picker.select(Array.from(event.dataTransfer.files));
  }
}
