import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideDsLocale } from '../../locale/locale.service';
import { DsButtonComponent } from '../button/button.component';
import { DsFileDropzoneComponent } from './file-dropzone.component';
import { type DsFileRejection } from './file-picker.controller';
import { DsFilePickerDirective } from './file-picker.directive';

@Component({
  imports: [DsButtonComponent, DsFileDropzoneComponent, DsFilePickerDirective],
  template: `
    <form (submit)="$event.preventDefault(); submits = submits + 1">
      <button dsFilePicker [accept]="accept" [multiple]="multiple" [disabled]="disabled"
        [maxFileSize]="size" [maxFiles]="count"
        (filesSelected)="selected.push($event)" (filesRejected)="rejected.push($event)">Открыть</button>
      <button dsButton dsFilePicker [loading]="loading" (filesSelected)="selected.push($event)">
        Импорт
      </button>
      <fieldset [disabled]="groupDisabled">
        <ds-file-dropzone [accept]="accept" [multiple]="multiple" [disabled]="disabled"
          [maxFileSize]="size" [maxFiles]="count"
          (filesSelected)="selected.push($event)" (filesRejected)="rejected.push($event)">
          <span>До 4 байт</span>
        </ds-file-dropzone>
      </fieldset>
    </form>
  `,
})
class Host {
  accept = '.csv, image/*, application/pdf';
  multiple = false;
  count?: number;
  size = 4;
  disabled = false;
  groupDisabled = false;
  loading = false;
  submits = 0;
  selected: (readonly File[])[] = [];
  rejected: (readonly DsFileRejection[])[] = [];
}

const csv = new File(['1234'], 'data.CSV');
const pdf = new File(['1'], 'report', { type: 'application/pdf' });
const image = new File(['1'], 'logo', { type: 'image/png' });
const wrong = new File(['1'], 'data.csv.txt');
const large = new File(['12345'], 'large.csv');

function transfer(files: File[]) {
  const data = new DataTransfer();
  for (const file of files) data.items.add(file);
  return data;
}

function setup() {
  const locale = signal('ru');
  TestBed.configureTestingModule({
    providers: [provideDsLocale({ locale, translations: { filePicker: { choose: 'Обзор' } } })],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const [plain, styled, zone] = Array.from(root.querySelectorAll('button'));
  const opened = spyOn(HTMLInputElement.prototype, 'click');
  function choose(...files: File[]) {
    const input = opened.calls.mostRecent().object as HTMLInputElement;
    input.files = transfer(files).files;
    input.dispatchEvent(new Event('change'));
    return input;
  }
  function drag(type: string, ...files: File[]) {
    const event = new DragEvent(type, { dataTransfer: transfer(files), bubbles: true, cancelable: true });
    zone.dispatchEvent(event);
    return event;
  }
  return { fixture, host: fixture.componentInstance, plain, styled, zone, opened, choose, drag, locale };
}

describe('File picker', () => {
  it('keeps native button semantics, prevents submit and resets after every choice', () => {
    const { plain, host, choose } = setup();
    expect(plain.type).toBe('button');
    plain.click();
    const input = choose(csv);
    expect(input.accept).toBe(host.accept);
    expect(input.multiple).toBeFalse();
    expect(input.value).toBe('');
    plain.click();
    choose(csv);
    plain.click();
    choose();
    expect(host.submits).toBe(0);
    expect(host.selected).toEqual([[csv], [csv]]);
    expect(host.rejected).toEqual([]);
  });

  it('checks extension, MIME and wildcard for dialog and drop using current limits', () => {
    const { host, fixture, zone, choose, drag } = setup();
    host.multiple = true;
    host.count = 3;
    fixture.detectChanges();
    zone.click();
    expect(choose(csv, image, pdf).multiple).toBeTrue();
    drag('drop', csv, image, pdf);
    expect(host.selected).toEqual([[csv, image, pdf], [csv, image, pdf]]);
    host.count = 0;
    fixture.detectChanges();
    drag('drop', csv);
    expect(host.rejected).toEqual([[{ reason: 'tooMany', count: 1, limit: 0 }]]);
  });

  it('rejects the entire batch and identifies the offending files on both paths', () => {
    const { host, fixture, plain, choose, drag } = setup();
    host.multiple = true;
    fixture.detectChanges();
    plain.click();
    choose(csv, wrong, large);
    drag('drop', csv, wrong, large);
    const reasons = [
      { reason: 'invalidType' as const, file: wrong, accept: host.accept },
      { reason: 'tooLarge' as const, file: large, limit: 4 },
    ];
    expect(host.rejected).toEqual([reasons, reasons]);
    expect(host.selected).toEqual([]);
  });

  it('does not silently take the first dropped file in single mode', () => {
    const { host, drag } = setup();
    expect(drag('drop', csv, pdf).defaultPrevented).toBeTrue();
    expect(host.rejected).toEqual([[{ reason: 'tooMany', count: 2, limit: 1 }]]);
    expect(host.selected).toEqual([]);
  });

  it('ignores empty drops, resets the highlight and updates localized labels', () => {
    const { host, fixture, zone, drag, locale } = setup();
    expect(drag('dragover').defaultPrevented).toBeFalse();
    drag('dragover', csv);
    fixture.detectChanges();
    expect(zone.textContent).toContain('Отпустите для выбора');
    drag('dragleave');
    locale.set('en');
    fixture.detectChanges();
    expect(zone.textContent).toContain('Drop a file here');
    expect(zone.textContent).toContain('Обзор');
    expect(zone.textContent).toContain('До 4 байт');
    drag('drop');
    expect(host.selected).toEqual([]);
    expect(host.rejected).toEqual([]);
  });

  it('respects disabled fieldsets for pending dialogs and drops, even without a disabled input', () => {
    const { host, fixture, zone, choose, drag } = setup();
    zone.click();
    host.groupDisabled = true;
    fixture.detectChanges();
    expect(zone.matches(':disabled')).toBeTrue();
    choose(csv);
    expect(drag('dragover', csv).dataTransfer?.dropEffect).toBe('none');
    fixture.detectChanges();
    expect(zone.textContent).not.toContain('Отпустите');
    expect(drag('drop', wrong).defaultPrevented).toBeTrue();
    expect(host.selected).toEqual([]);
    expect(host.rejected).toEqual([]);
    host.groupDisabled = false;
    fixture.detectChanges();
    drag('drop', csv);
    expect(host.selected).toEqual([[csv]]);
  });

  it('blocks disabled and loading triggers and ignores an outstanding dialog on destroy', () => {
    const { host, fixture, plain, styled, zone, opened, choose, drag } = setup();
    plain.click();
    host.disabled = host.loading = true;
    fixture.detectChanges();
    plain.click();
    styled.click();
    zone.click();
    expect(opened).toHaveBeenCalledTimes(1);
    choose(csv);
    expect(drag('drop', csv).defaultPrevented).toBeTrue();
    host.disabled = false;
    fixture.detectChanges();
    plain.click();
    fixture.destroy();
    choose(csv);
    expect(host.selected).toEqual([]);
    expect(host.rejected).toEqual([]);
  });
});
