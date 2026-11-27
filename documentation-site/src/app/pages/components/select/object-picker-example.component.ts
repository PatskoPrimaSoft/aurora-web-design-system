import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import {
  DsButtonComponent,
  DsCheckboxComponent,
  DsFormFieldComponent,
  DsIconComponent,
  DsInputDirective,
  DsPanelComponent,
  DsPrefixDirective,
  DsSuffixDirective,
} from '@primasoftllc/design-system/angular';

@Component({
  selector: 'aurora-object-picker-example',
  imports: [
    DsButtonComponent,
    DsCheckboxComponent,
    DsFormFieldComponent,
    DsIconComponent,
    DsInputDirective,
    DsPanelComponent,
    DsPrefixDirective,
    DsSuffixDirective,
  ],
  templateUrl: './object-picker-example.component.html',
  styleUrl: './object-picker-example.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ObjectPickerExampleComponent {
  protected readonly panelHeight = 360;
  private readonly objects = [
    'МАЗ 5440',
    'МАЗ 6430',
    'МАЗ 6501',
    'МАЗ 6312',
    'МАЗ 5340',
    'МАЗ 5550',
    'Volvo FH16',
    'Volvo FM',
    'Scania R450',
    'Scania P360',
    'MAN TGX',
    'MAN TGS',
    'DAF XF',
    'DAF CF',
    'Renault T',
    'Renault K',
    'ГАЗ Next',
    'ГАЗ Соболь',
    'КАМАЗ 5490',
    'КАМАЗ 65115',
    'Урал Next',
    'IVECO Stralis',
    'Isuzu NPR',
    'Ford Transit',
  ].map((label, index) => ({ id: 'vehicle-' + (index + 1), label }));

  // The form stores applied IDs. The read-only input displays a summary.
  protected readonly selection = new FormControl<string[]>([], { nonNullable: true });
  private readonly applied = toSignal(this.selection.valueChanges, {
    initialValue: this.selection.value,
  });
  protected readonly summary = computed(() => {
    const ids = this.applied();
    const first = this.objects.find(({ id }) => id === ids[0])?.label ?? '';
    return ids.length > 1 ? first + ' и ещё ' + (ids.length - 1) : first;
  });
  protected readonly query = signal('');
  protected readonly draft = signal<ReadonlySet<string>>(new Set());
  protected readonly visibleObjects = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.objects.filter(({ label }) => label.toLowerCase().includes(query));
  });
  private readonly visibleCount = computed(
    () => this.visibleObjects().filter(({ id }) => this.draft().has(id)).length,
  );
  protected readonly allVisibleChecked = computed(
    () => this.visibleCount() > 0 && this.visibleCount() === this.visibleObjects().length,
  );
  protected readonly someVisibleChecked = computed(
    () => this.visibleCount() > 0 && !this.allVisibleChecked(),
  );

  protected open(panel: DsPanelComponent, anchor: HTMLInputElement, event?: KeyboardEvent): void {
    if (event) {
      if (!['Enter', ' ', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
    }
    if (panel.isOpen()) return;
    this.draft.set(new Set(this.selection.value));
    this.query.set('');
    panel.openAt(anchor);
  }

  protected filter(query: string, list: HTMLElement): void {
    this.query.set(query);
    list.scrollTop = 0;
  }

  protected toggleObject(id: string, checked: boolean): void {
    const next = new Set(this.draft());
    if (checked) next.add(id);
    else next.delete(id);
    this.draft.set(next);
  }

  protected toggleVisible(checked: boolean): void {
    const next = new Set(this.draft());
    for (const { id } of this.visibleObjects()) {
      if (checked) next.add(id);
      else next.delete(id);
    }
    this.draft.set(next);
  }

  protected apply(panel: DsPanelComponent): void {
    const selected = this.objects.filter(({ id }) => this.draft().has(id)).map(({ id }) => id);
    this.selection.setValue(selected);
    this.selection.markAsDirty();
    panel.close();
  }

  protected discardDraft(): void {
    this.draft.set(new Set());
    this.query.set('');
    this.selection.markAsTouched();
  }
}
