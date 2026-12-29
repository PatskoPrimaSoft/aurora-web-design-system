import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const filePickerSnippets = {
  basic: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsButtonComponent,
  DsFilePickerDirective,
} from '@primasoftllc/design-system/ui-kit';

@Component({
  selector: 'app-files-basic',
  imports: [DsButtonComponent, DsFilePickerDirective],
  template: \`
    <button dsButton dsFilePicker type="button" icon="file_upload"
      (filesSelected)="choose($event)">Выбрать файл</button>
    <p role="status">{{ selection() }}</p>
  \`,
  styles: \`
    p {
      margin: max(8px, var(--ds-gap-sm)) 0 0;
      font: var(--ds-type-caption);
      color: var(--ds-fg-muted);
      overflow-wrap: anywhere;
    }
  \`,
})
export class BasicExample {
  readonly selection = signal('Файл не выбран');
  private attempts = 0;

  choose(files: readonly File[]): void {
    this.selection.set(files[0].name + ' · выбор № ' + ++this.attempts);
  }
}`,
  },
  attachments: {
    language: 'typescript',
    code: `import { Component, ElementRef, signal, viewChild, viewChildren } from '@angular/core';
import {
  DsFileDropzoneComponent,
  DsButtonComponent,
  type DsFileRejection,
} from '@primasoftllc/design-system/ui-kit';

@Component({
  selector: 'app-files-attachments',
  imports: [DsFileDropzoneComponent, DsButtonComponent],
  template: \`
    <ds-file-dropzone #dropzone multiple accept=".pdf,.xlsx" [maxFileSize]="5 * 1024 * 1024"
      [maxFiles]="3 - attachments().length" (filesSelected)="add($event)" (filesRejected)="reject($event)">
      PDF или XLSX · до 5 МБ на файл
    </ds-file-dropzone>
    <p role="status">Выбрано {{ attachments().length }} из 3</p>
    @if (error()) {
      <p role="alert">{{ error() }}</p>
    }
    @if (attachments().length) {
      <ul class="files">
        @for (file of attachments(); track file) {
          <li>
            <span>{{ file.name }}</span>
            <button #removeButton dsButton type="button" tone="ghost" size="sm" icon="close"
              [attr.aria-label]="'Удалить ' + file.name" (click)="remove($index)"></button>
          </li>
        }
      </ul>
    }
  \`,
  styles: \`
    p {
      margin: var(--ds-gap-sm) 0 0;
      overflow-wrap: anywhere;
    }
    [role='alert'] {
      color: var(--ds-danger-fg);
    }
    .files {
      list-style: none;
      padding: 0;
      margin: var(--ds-gap-sm) 0 0;
    }
    .files li {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ds-gap-sm);
      padding-block: var(--ds-gap-xs);
      border-top: var(--ds-border-width) solid var(--ds-divider);
    }
    .files span {
      min-width: 0;
      overflow-wrap: anywhere;
    }
  \`,
})
export class AttachmentsExample {
  readonly attachments = signal<readonly File[]>([]);
  readonly error = signal('');
  private readonly dropzone = viewChild.required('dropzone', { read: ElementRef });
  private readonly removeButtons = viewChildren('removeButton', { read: ElementRef });

  add(files: readonly File[]): void {
    this.error.set('');
    this.attachments.update((current) => [...current, ...files]);
  }

  remove(index: number): void {
    const buttons = this.removeButtons();
    const next = buttons[index + 1] ?? buttons[index - 1];
    (next?.nativeElement ?? this.dropzone().nativeElement.querySelector('button'))?.focus();
    this.error.set('');
    this.attachments.update((current) => current.filter((_, i) => i !== index));
  }

  reject(errors: readonly DsFileRejection[]): void {
    const first = errors[0];
    switch (first.reason) {
      case 'tooMany':
        this.error.set('Можно выбрать до трёх файлов. Удалите лишние или добавьте меньше.');
        break;
      case 'invalidType':
        this.error.set('Файл «' + first.file.name + '» не подходит. Выберите PDF или XLSX.');
        break;
      case 'tooLarge':
        this.error.set('Файл «' + first.file.name + '» больше 5 МБ. Выберите файл поменьше.');
    }
  }
}`,
  },
  field: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  DsFilePickerDirective,
  DsButtonComponent,
  DsFormFieldComponent,
  DsInputDirective,
  DsSuffixDirective,
  DsHintDirective,
  DsErrorDirective,
} from '@primasoftllc/design-system/ui-kit';

@Component({
  selector: 'app-files-field',
  imports: [ReactiveFormsModule, DsFilePickerDirective, DsButtonComponent, DsFormFieldComponent, DsInputDirective, DsSuffixDirective, DsHintDirective, DsErrorDirective],
  template: \`
    <ds-form-field label="Логотип">
      <input dsInput readonly [formControl]="logoName" placeholder="Файл не выбран" />
      <button dsButton dsSuffix dsFilePicker type="button" tone="ghost" size="sm"
        icon="attach_file" aria-label="Выбрать логотип" accept=".png"
        [maxFileSize]="1024 * 1024" (filesSelected)="setLogo($event)"
        (filesRejected)="logoError.set(true)"></button>
      @if (logoError()) {
        <span dsError role="alert">Выберите PNG до 1 МБ.</span>
      } @else {
        <span dsHint>PNG до 1 МБ</span>
      }
    </ds-form-field>
  \`,
})
export class FieldExample {
  readonly logoName = new FormControl('', { nonNullable: true });
  readonly logoError = signal(false);

  setLogo(files: readonly File[]): void {
    this.logoError.set(false);
    this.logoName.setValue(files[0].name);
  }
}`,
  },
  processing: {
    language: 'typescript',
    code: `import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timer } from 'rxjs';
import {
  DsButtonComponent,
  DsFilePickerDirective,
} from '@primasoftllc/design-system/ui-kit';

@Component({
  selector: 'app-files-processing',
  imports: [DsButtonComponent, DsFilePickerDirective],
  template: \`
    <button dsButton dsFilePicker type="button" [loading]="busy()" icon="file_upload"
      (filesSelected)="processFile($event)">Импортировать</button>
    <p role="status">{{ result() }}</p>
  \`,
  styles: \`
    p {
      margin: var(--ds-gap-sm) 0 0;
      overflow-wrap: anywhere;
    }
  \`,
})
export class ProcessingExample {
  readonly busy = signal(false);
  readonly result = signal('Ожидание файла');
  private readonly destroyRef = inject(DestroyRef);

  processFile(files: readonly File[]): void {
    this.busy.set(true);
    this.result.set('Обработка…');
    timer(1500).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.result.set('Обработан файл «' + files[0].name + '»');
      this.busy.set(false);
    });
  }
}`,
  },
  disabled: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import {
  DsSwitchComponent,
  DsButtonComponent,
  DsFilePickerDirective,
  DsFileDropzoneComponent,
} from '@primasoftllc/design-system/ui-kit';

@Component({
  selector: 'app-files-disabled',
  imports: [DsSwitchComponent, DsButtonComponent, DsFilePickerDirective, DsFileDropzoneComponent],
  template: \`
    <div class="sample">
      <ds-switch label="Разрешить выбор" [(checked)]="enabled" />
      <button dsButton dsFilePicker type="button" [disabled]="!enabled()"
        (filesSelected)="last.set($event[0].name)">Выбрать файл</button>
    </div>
    <ds-file-dropzone [disabled]="!enabled()" (filesSelected)="last.set($event[0].name)"
      (filesRejected)="last.set('Выберите один файл')" />
    <p role="status">{{ last() }}</p>
  \`,
  styles: \`
    p {
      margin: var(--ds-gap-sm) 0 0;
      overflow-wrap: anywhere;
    }
    .sample {
      display: flex;
      align-items: center;
      gap: var(--ds-gap-md);
      flex-wrap: wrap;
      margin-bottom: var(--ds-gap-md);
    }
  \`,
})
export class DisabledExample {
  readonly enabled = signal(false);
  readonly last = signal('Файл не выбран');
}`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsFileDropzoneComponent } from '@primasoftllc/design-system/ui-kit';

@Component({
  selector: 'app-import',
  imports: [DsFileDropzoneComponent],
  template: \`
    <ds-file-dropzone accept=".csv"
      (filesSelected)="file.set($event[0]); error.set(false)"
      (filesRejected)="error.set(true)">
      Один файл CSV
    </ds-file-dropzone>
    <p role="status">{{ file()?.name }}</p>
    @if (error()) { <p role="alert">Выберите один CSV.</p> }
  \`,
})
export class ImportExample {
  readonly file = signal<File | null>(null);
  readonly error = signal(false);
}`,
  },
} as const satisfies Record<string, CodeSnippet>;
