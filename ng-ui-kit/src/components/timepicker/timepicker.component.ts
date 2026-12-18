import {
  afterNextRender, booleanAttribute, ChangeDetectionStrategy, ChangeDetectorRef, Component,
  computed, DestroyRef, effect, ElementRef, inject, Injector, input, output, signal, viewChild, viewChildren,
  type OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgControl, type ControlValueAccessor } from '@angular/forms';
import { DsLocaleService } from '../../locale/locale.service';
import { DsIconComponent } from '../icon/icon.component';
import { DsPanelComponent } from '../panel/panel.component';
import { DsTriggerDirective } from '../panel/panel-trigger.directive';

export type DsTimepickerState = 'default' | 'error' | 'warning';

const pad = (part: number) => String(part).padStart(2, '0');
const minuteOptions = Array.from({ length: 60 }, (_, i) => pad(i));
const columns = [
  { key: 'hours', options: minuteOptions.slice(0, 24) },
  { key: 'minutes', options: minuteOptions },
  { key: 'seconds', options: minuteOptions },
] as const;

function splitTime(value: number | null): string[] {
  return value === null
    ? ['', '', '']
    : [Math.floor(value / 3600), Math.floor(value / 60) % 60, value % 60].map(pad);
}

/** Время суток в секундах от полуночи. Пустое поле и 00:00 имеют разные значения. */
@Component({
  selector: 'ds-timepicker',
  imports: [DsIconComponent, DsPanelComponent, DsTriggerDirective],
  templateUrl: './timepicker.component.html',
  styleUrl: './timepicker.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'group',
    '(focusin)': 'onFocusIn()',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class DsTimepickerComponent implements ControlValueAccessor, OnInit {
  readonly value = input<number | null>(null);
  readonly valueChange = output<number | null>();
  readonly showSeconds = input(false, { transform: booleanAttribute });
  readonly embedded = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly state = input<DsTimepickerState>('default');
  readonly focused = output<void>();
  readonly blurred = output<void>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly control = inject(NgControl, { optional: true, self: true });
  private readonly locale = inject(DsLocaleService);
  private readonly inputs = viewChildren<ElementRef<HTMLInputElement>>('part');
  private readonly panel = viewChild.required(DsPanelComponent);
  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly labels = computed(() => this.locale.translations().timepicker);
  protected readonly fields = computed(() => this.showSeconds() ? columns : columns.slice(0, 2));
  protected readonly parts = signal(splitTime(null));
  private committed: number | null = null;
  private editing = false;
  private hasFocus = false;
  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    if (this.control) {
      this.control.valueAccessor = this;
    } else {
      effect(() => {
        const value = this.value();
        // При [(value)] своё изменение возвращается через input. Сохраняем незаполненные части до выхода.
        if (value !== this.committed) this.writeValue(value);
      });
    }
    effect(() => {
      if (this.isDisabled()) this.panel().close({ returnFocus: false });
    });
  }

  ngOnInit(): void {
    // markAllAsTouched и внешние ошибки формы также должны обновить OnPush-поле.
    this.control?.control?.events.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cdr.markForCheck());
  }

  protected get visualState(): DsTimepickerState {
    if (this.isDisabled()) return 'default';
    return this.control?.invalid && (this.control.touched || this.control.dirty) ? 'error' : this.state();
  }

  writeValue(value: number | null): void {
    this.committed = value !== null && Number.isInteger(value) && value >= 0 && value < 86400 ? value : null;
    this.parts.set(splitTime(this.committed));
    this.editing = false;
  }

  registerOnChange(fn: (value: number | null) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(disabled: boolean): void { this.formDisabled.set(disabled); }

  protected onFocusIn(): void {
    if (!this.hasFocus) {
      this.hasFocus = true;
      this.focused.emit();
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    // Вложенная панель остаётся в DOM группы, даже когда браузер показывает её в верхнем слое.
    if (this.host.nativeElement.contains(event.relatedTarget as Node | null)) return;
    this.hasFocus = false;
    this.editing = false;
    this.panel().close({ returnFocus: false });
    this.parts.set(splitTime(this.committed));
    if (!this.isDisabled()) {
      this.onTouched();
      this.blurred.emit();
    }
  }

  protected focusPart(input: HTMLInputElement): void {
    this.panel().close({ returnFocus: false });
    input.select();
  }

  protected typePart(index: number, input: HTMLInputElement): void {
    if (this.isDisabled()) return;
    const digits = input.value.replace(/\D/g, '').slice(0, 2);
    if (input.value && !digits) {
      input.value = this.parts()[index];
      input.select();
      return;
    }
    input.value = digits;
    this.editing = true;
    this.replacePart(index, digits);
    if (digits.length === 2) this.inputs()[index + 1]?.nativeElement.focus();
  }

  private replacePart(index: number, value: string): void {
    const next = [...this.parts()];
    next[index] = value;
    this.parts.set(next);
  }

  protected commitPart(index: number): void {
    // Фокус без редактирования не сбрасывает скрытые секунды.
    if (!this.editing || this.isDisabled()) return;
    const raw = this.parts()[index];
    if (raw) {
      const part = pad(Math.min(Number(raw), columns[index].options.length - 1));
      // При вставке 99 вместо 23 итог не меняется, и Angular не перепишет DOM сам.
      this.inputs()[index].nativeElement.value = part;
      this.replacePart(index, part);
    }
    this.publish();
  }

  private publish(): void {
    this.editing = false;
    const [hours, minutes, seconds] = this.parts();
    const showSeconds = this.showSeconds();
    const empty = !hours && !minutes && !(showSeconds && seconds);
    const value = empty ? null : Number(hours) * 3600 + Number(minutes) * 60 + (showSeconds ? Number(seconds) : 0);
    if (!showSeconds && seconds) this.replacePart(2, empty ? '' : '00');
    if (value === this.committed) return;
    this.committed = value;
    this.onChange(value);
    this.valueChange.emit(value);
  }

  protected step(event: KeyboardEvent, index: number, input: HTMLInputElement): void {
    if (this.isDisabled()) return;
    if (event.key === 'Enter') this.commitPart(index);
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const count = columns[index].options.length;
    const next = (Number(this.parts()[index]) + count + (event.key === 'ArrowUp' ? 1 : -1)) % count;
    this.choose(index, pad(next));
    input.value = pad(next);
    input.select();
  }

  protected choose(index: number, value: string): void {
    if (this.isDisabled()) return;
    this.replacePart(index, value);
    this.publish();
    this.parts.set(splitTime(this.committed));
  }

  protected openColumns(): void {
    // Списки создаются только в открытой панели. Измеряем их после отрисовки.
    afterNextRender(() => {
      const panel = this.panel();
      if (!panel.isOpen()) return;
      panel.openAt();
      const selected = panel.element.querySelectorAll<HTMLElement>('[aria-selected="true"]');
      selected[0]?.focus({ preventScroll: true });
      selected.forEach(option => {
        const list = option.parentElement!;
        list.scrollTop = option.offsetTop - (list.clientHeight - option.offsetHeight) / 2;
      });
    }, { injector: this.injector });
  }

  protected navigate(event: KeyboardEvent, index: number, list: HTMLElement): void {
    const options = columns[index].options;
    const current = Number(this.parts()[index]);
    let next: number;
    switch (event.key) {
      case 'ArrowDown': next = (current + 1) % options.length; break;
      case 'ArrowUp': next = (current + options.length - 1) % options.length; break;
      case 'Home': next = 0; break;
      case 'End': next = options.length - 1; break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.choose(index, options[next]);
    (list.children[next] as HTMLButtonElement).focus();
  }
}
