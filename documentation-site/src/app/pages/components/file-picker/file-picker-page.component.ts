import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { timer } from 'rxjs';
import {
  AuroraScopeDirective,
  DsCardComponent,
  DsButtonComponent,
  DsErrorDirective,
  DsFileDropzoneComponent,
  DsFilePickerDirective,
  DsFormFieldComponent,
  DsHintDirective,
  DsInputDirective,
  DsSuffixDirective,
  DsSwitchComponent,
  type DsFileRejection,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { filePickerSnippets } from './file-picker-page.snippets';

@Component({
  selector: 'aurora-file-picker-page',
  imports: [
    ArticleLayoutComponent,
    CodeBlockComponent,
    AuroraScopeDirective,
    ReactiveFormsModule,
    DsCardComponent,
    DsButtonComponent,
    DsErrorDirective,
    DsFileDropzoneComponent,
    DsFilePickerDirective,
    DsFormFieldComponent,
    DsHintDirective,
    DsInputDirective,
    DsSuffixDirective,
    DsSwitchComponent,
  ],
  templateUrl: './file-picker-page.component.html',
  styleUrl: './file-picker-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilePickerPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = filePickerSnippets;

  protected readonly selection = signal('Файл не выбран');
  private attempts = 0;

  protected choose(files: readonly File[]): void {
    this.selection.set(files[0].name + ' · выбор № ' + ++this.attempts);
  }

  protected readonly attachments = signal<readonly File[]>([]);
  protected readonly error = signal('');
  private readonly dropzone = viewChild.required('dropzone', { read: ElementRef });
  private readonly removeButtons = viewChildren('removeButton', { read: ElementRef });

  protected add(files: readonly File[]): void {
    this.error.set('');
    this.attachments.update((current) => [...current, ...files]);
  }

  protected remove(index: number): void {
    // Переносим фокус до того, как Angular удалит активную кнопку из DOM.
    const buttons = this.removeButtons();
    const next = buttons[index + 1] ?? buttons[index - 1];
    (next?.nativeElement ?? this.dropzone().nativeElement.querySelector('button'))?.focus();
    this.error.set('');
    this.attachments.update((current) => current.filter((_, i) => i !== index));
  }

  protected reject(errors: readonly DsFileRejection[]): void {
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

  protected readonly logoName = new FormControl('', { nonNullable: true });
  protected readonly logoError = signal(false);

  protected setLogo(files: readonly File[]): void {
    this.logoError.set(false);
    this.logoName.setValue(files[0].name);
  }

  protected readonly busy = signal(false);
  protected readonly result = signal('Ожидание файла');
  private readonly destroyRef = inject(DestroyRef);

  protected processFile(files: readonly File[]): void {
    this.busy.set(true);
    this.result.set('Обработка…');
    timer(1500)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.result.set('Обработан файл «' + files[0].name + '»');
        this.busy.set(false);
      });
  }

  protected readonly enabled = signal(false);
  protected readonly last = signal('Файл не выбран');
}
