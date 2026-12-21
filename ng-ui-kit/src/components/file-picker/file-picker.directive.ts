import { booleanAttribute, Directive, ElementRef, inject, input, output } from '@angular/core';
import { type DsFileRejection, fileLimit, FilePickerController } from './file-picker.controller';

/** Открывает диалог выбора файлов с нативной кнопки, в том числе с dsButton. */
@Directive({
  selector: 'button[dsFilePicker]',
  // Без type кнопка становится целью неявной отправки формы по Enter из соседнего поля.
  host: { type: 'button', '(click)': 'open($event)' },
})
export class DsFilePickerDirective {
  readonly accept = input('');
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly maxFiles = input(undefined, { transform: fileLimit });
  readonly maxFileSize = input(undefined, { transform: fileLimit });
  readonly filesSelected = output<readonly File[]>();
  readonly filesRejected = output<readonly DsFileRejection[]>();

  private readonly button = inject(ElementRef<HTMLButtonElement>).nativeElement;
  private readonly picker = new FilePickerController(this, () => this.button);

  protected open(event: MouseEvent): void {
    if (event.defaultPrevented) return;
    event.preventDefault();
    this.picker.open();
  }
}
