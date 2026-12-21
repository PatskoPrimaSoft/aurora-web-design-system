import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  DsFileDropzoneComponent,
  DsFilePickerDirective,
  type DsFileRejection,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'file-picker-demo',
  imports: [DsFilePickerDirective, DsFileDropzoneComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" dsFilePicker (filesSelected)="name.set($event[0].name)">Выбрать файл</button>
    <ds-file-dropzone accept=".csv" multiple maxFiles="2" (filesRejected)="errors.set($event)" />
    <output>{{ name() }} {{ errors().at(0)?.reason }}</output>
  `,
})
export class FilePickerDemo {
  readonly name = signal('');
  readonly errors = signal<readonly DsFileRejection[]>([]);
}
