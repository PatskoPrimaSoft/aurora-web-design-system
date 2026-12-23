import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  input,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';

export type DsRadioOrientation = 'vertical' | 'horizontal';

/** Один вариант радиогруппы; value — строка, общая для нативных input. */
export interface DsRadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

let nextRadioGroupId = 0;

/** Нативные radio с общим name: выбран максимум один вариант, снять выбор нельзя. */
@Component({
  selector: 'ds-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './radio-group.component.html',
  styleUrl: './radio-group.component.css',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DsRadioGroupComponent), multi: true },
  ],
  host: {
    // Accessible names/descriptions belong to the fieldset and its options, not a second control on the host.
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})
export class DsRadioGroupComponent implements ControlValueAccessor {
  readonly options = input<readonly DsRadioOption[]>([]);
  readonly value = input<string | null>(null);
  readonly label = input<string>();
  readonly hint = input<string>();
  readonly error = input<string>();
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly orientation = input<DsRadioOrientation>('vertical');
  readonly name = input<string>();
  readonly groupId = input<string>();
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledBy = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedBy = input<string | undefined>(undefined, { alias: 'aria-describedby' });
  readonly valueChange = output<string>();

  // Local selection also supports standalone usage; input updates resynchronise it.
  protected readonly currentValue = signal<string | null>(null);
  private readonly formAttached = signal(false);
  private readonly formDisabled = signal(false);
  private readonly nativeControls = viewChildren<ElementRef<HTMLInputElement>>('radio');
  private readonly generatedId = 'ds-radio-' + nextRadioGroupId++;
  protected readonly nativeGroupId = computed(() => this.groupId() || this.generatedId);
  protected readonly groupName = computed(() => this.name() || this.nativeGroupId());
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  /** The app decides when to show the error; the message replaces the hint, as in ds-form-field. */
  protected readonly message = computed(() => this.error() || this.hint() || null);
  protected readonly messageId = computed(() => this.nativeGroupId() + '-help');
  protected readonly groupDescribedBy = computed(
    () =>
      [this.ariaDescribedBy(), this.message() ? this.messageId() : null]
        .filter(Boolean)
        .join(' ') || null,
  );

  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor() {
    effect(() => {
      // Forms own the value once a CVA is attached; do not also bind value in that mode.
      if (!this.formAttached()) this.currentValue.set(this.value());
    });
  }

  writeValue(value: unknown): void {
    this.formAttached.set(true);
    const next = typeof value === 'string' ? value : null;
    this.currentValue.set(next);
    // A form can reset synchronously after native activation, before Angular updates bindings.
    for (const control of this.nativeControls()) {
      control.nativeElement.checked = control.nativeElement.value === next;
    }
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  protected isSelected(option: DsRadioOption): boolean {
    return this.currentValue() === option.value;
  }

  protected isOptionDisabled(option: DsRadioOption): boolean {
    return this.isDisabled() || option.disabled === true;
  }

  protected optionLabelId(index: number): string {
    return `${this.nativeGroupId()}-${index}-label`;
  }

  protected optionDescriptionId(index: number): string {
    return `${this.nativeGroupId()}-${index}-description`;
  }

  protected optionDescribedBy(option: DsRadioOption, index: number): string | null {
    return [
      option.description ? this.optionDescriptionId(index) : null,
      this.message() ? this.messageId() : null,
    ]
      .filter(Boolean)
      .join(' ') || null;
  }

  protected change(event: Event): void {
    const control = event.target as HTMLInputElement;
    if (this.isDisabled()) {
      control.checked = this.currentValue() === control.value;
      return;
    }
    // Activation always means selecting the option; the browser unchecks the other group members.
    this.currentValue.set(control.value);
    this.onChange(control.value);
    this.valueChange.emit(control.value);
  }
}
