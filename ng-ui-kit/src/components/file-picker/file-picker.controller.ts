import { DOCUMENT } from '@angular/common';
import { DestroyRef, inject, numberAttribute, type OutputEmitterRef } from '@angular/core';

/** Причина отказа для всей группы или конкретного файла. */
export type DsFileRejection =
  | { readonly reason: 'tooMany'; readonly limit: number; readonly count: number }
  | { readonly reason: 'invalidType'; readonly file: File; readonly accept: string }
  | { readonly reason: 'tooLarge'; readonly file: File; readonly limit: number };

interface FilePickerBindings {
  accept(): string;
  multiple(): boolean;
  maxFiles(): number | undefined;
  maxFileSize(): number | undefined;
  readonly filesSelected: OutputEmitterRef<readonly File[]>;
  readonly filesRejected: OutputEmitterRef<readonly DsFileRejection[]>;
}

export function fileLimit(value: unknown): number | undefined {
  const limit = numberAttribute(value);
  return Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : undefined;
}

function matchesType(file: File, formats: string[]): boolean {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return formats.some((format) => {
    if (format.startsWith('.')) return name.endsWith(format);
    if (format === '*/*') return true;
    if (format.endsWith('/*')) return type.startsWith(format.slice(0, -1));
    return type === format;
  });
}

/** Одна попытка выбора даёт ровно один результат. Отмена диалога не создаёт событий. */
export class FilePickerController {
  private readonly input = inject(DOCUMENT).createElement('input');

  constructor(
    private readonly bindings: FilePickerBindings,
    private readonly button: () => HTMLButtonElement,
  ) {
    this.input.type = 'file';
    this.input.onchange = () => {
      const files = Array.from(this.input.files ?? []);
      // Повторный выбор того же файла тоже должен вызвать change.
      this.input.value = '';
      this.select(files);
    };
    inject(DestroyRef).onDestroy(() => {
      this.input.onchange = null;
    });
  }

  // :disabled учитывает также родительский fieldset, в том числе при возврате из диалога.
  disabled(): boolean {
    return this.button().matches(':disabled');
  }

  open(): void {
    if (this.disabled()) return;
    this.input.accept = this.bindings.accept();
    this.input.multiple = this.bindings.multiple();
    this.input.click();
  }

  select(files: readonly File[]): void {
    if (this.disabled() || !files.length) return;
    const picker = this.bindings;
    const maxFiles = picker.maxFiles() ?? Infinity;
    const limit = picker.multiple() ? maxFiles : Math.min(1, maxFiles);
    if (files.length > limit) {
      picker.filesRejected.emit([{ reason: 'tooMany', limit, count: files.length }]);
      return;
    }

    const accept = picker.accept();
    const formats = accept.toLowerCase().split(',').map((part) => part.trim()).filter(Boolean);
    const size = picker.maxFileSize();
    const errors: DsFileRejection[] = [];
    for (const file of files) {
      if (formats.length && !matchesType(file, formats)) {
        errors.push({ reason: 'invalidType', file, accept });
      } else if (size !== undefined && file.size > size) {
        errors.push({ reason: 'tooLarge', file, limit: size });
      }
    }
    if (errors.length) picker.filesRejected.emit(errors);
    else picker.filesSelected.emit(files);
  }
}
