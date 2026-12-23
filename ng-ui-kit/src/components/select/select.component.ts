import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  effect,
  ElementRef,
  DoCheck,
  Injector,
  forwardRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from "@angular/core";
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  NgControl,
  Validators,
} from "@angular/forms";
import { DsFieldControl } from "../form-field/field-control";
import { DsPanelComponent } from "../panel/panel.component";
import { DsSelectItemDirective } from "./select-item.directive";
import { DsSelectOption } from "./select.types";

let nextSelectId = 0;

interface SelectRow<T> {
  readonly value: T;
  readonly label: string;
  readonly disabled: boolean;
  readonly elementId: string;
  /** Пункт проекции; для строк из массива отсутствует. */
  readonly item: DsSelectItemDirective<T> | null;
}

/**
 * Выпадающий выбор значения: закрытое поле показывает подпись выбранного
 * варианта или плейсхолдер, клик раскрывает панель со списком вариантов.
 * Варианты задаются массивом options либо проекцией элементов с dsSelectItem —
 * один способ наполнения на экземпляр. Значение селекта — id варианта;
 * поддерживаются формы и событие valueChange.
 */
@Component({
  selector: "ds-select",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: "./select.component.html",
  styleUrl: "./select.component.css",
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DsSelectComponent),
      multi: true,
    },
  ],
  imports: [DsPanelComponent],
  host: {
    "data-ds-select": "",
    // Static attributes belong to the interactive combobox, not to both elements.
    "[attr.id]": "null",
    "[attr.aria-label]": "null",
    "[attr.aria-labelledby]": "null",
    "[attr.aria-describedby]": "null",
  },
})
export class DsSelectComponent<T>
  implements ControlValueAccessor, DsFieldControl, DoCheck
{
  readonly options = input<readonly DsSelectOption<T>[]>([]);
  readonly value = input<T | null>(null);
  readonly valueChange = output<T>();
  readonly placeholder = input<string>();
  readonly id = input<string>();
  readonly ariaLabel = input<string | null>(null, { alias: "aria-label" });
  readonly ariaLabelledBy = input<string | null>(null, { alias: "aria-labelledby" });
  readonly ariaDescribedBy = input<string | null>(null, { alias: "aria-describedby" });
  /** Публичный параметр блокировки; состояние складывается с отключением формой. */
  readonly disabledInput = input(false, {
    alias: "disabled",
    transform: booleanAttribute,
  });
  readonly requiredInput = input(false, {
    alias: "required",
    transform: booleanAttribute,
  });

  protected readonly items = contentChildren(DsSelectItemDirective);
  private readonly field = viewChild.required<ElementRef<HTMLElement>>("field");
  private readonly injector = inject(Injector);
  private readonly panel = viewChild.required(DsPanelComponent);

  private readonly generatedId = `ds-select-${nextSelectId++}`;
  protected readonly listId = `${this.generatedId}-list`;

  /** @internal ID контрола для связки с ds-form-field. */
  readonly controlId = computed(() => this.id() || this.generatedId);
  readonly disabled = computed(
    () => this.disabledInput() || this.formDisabled(),
  );
  private readonly formRequired = signal(false);
  readonly required = computed(
    () => this.requiredInput() || this.formRequired(),
  );
  readonly readOnly = signal(false).asReadonly();
  readonly multiline = false;

  private readonly openState = signal(false);
  readonly open = this.openState.asReadonly();
  protected readonly currentValue = signal<T | null>(null);
  protected readonly activeIndex = signal<number | null>(null);
  private readonly formAttached = signal(false);
  private readonly formDisabled = signal(false);
  private readonly descriptionId = signal<string | null>(null);
  private readonly labelId = signal<string | null>(null);
  protected readonly invalid = signal(false);
  protected readonly labelledBy = computed(
    () => this.ariaLabelledBy() || (this.ariaLabel() ? null : this.labelId()),
  );
  protected readonly describedBy = computed(() => {
    const ids = (this.ariaDescribedBy() ?? "").split(/\s+/).filter(Boolean);
    const message = this.descriptionId();
    if (message) ids.push(message);
    return [...new Set(ids)].join(" ") || null;
  });

  protected readonly displayLabel = computed(() => {
    const value = this.currentValue();
    if (value === null) return this.placeholder() ?? "";
    const row = this.rows().find((row) => row.value === value);
    return row?.label ?? this.placeholder() ?? "";
  });

  /** Нормализованные строки: из массива или из проекции ds-select-item. */
  protected readonly rows = computed<SelectRow<T>[]>(() => {
    const projected = this.items();
    if (projected.length > 0) {
      return projected
        .filter((item) => item.initialized())
        .map((item) => ({
          value: item.value() as T,
          label: item.label(),
          disabled: item.disabled(),
          elementId: item.elementId(),
          item,
        }));
    }
    return this.options().map((option, index) => ({
      value: option.id,
      label: option.label,
      disabled: option.disabled === true,
      elementId: `${this.listId}-option-${index}`,
      item: null,
    }));
  });

  protected readonly activeDescendant = computed<string | null>(() => {
    const index = this.activeIndex();
    if (!this.open() || index === null) return null;
    return this.rows()[index]?.elementId ?? null;
  });

  private onChange: (value: T | null) => void = () => {};
  private onTouched: () => void = () => {};
  protected touchedOnClose = false;

  constructor() {
    afterRenderEffect({
      earlyRead: () => {
        const id = this.activeDescendant();
        if (id === null) return;
        const layer = this.panel().element;
        const option = layer.querySelector<HTMLElement>(`[id="${id}"]`);
        if (!option) return;
        const top = layer.getBoundingClientRect().top + layer.clientTop;
        const bottom = top + layer.clientHeight;
        const row = option.getBoundingClientRect();
        const delta =
          row.top < top ? row.top - top : Math.max(0, row.bottom - bottom);
        if (delta !== 0) return { layer, top: layer.scrollTop + delta };
      },
      write: (position) => {
        const scroll = position();
        // Keep DOM focus on the field and scroll only the options panel.
        if (scroll) scroll.layer.scrollTop = scroll.top;
      },
    });
    effect(() => {
      if (this.disabled() && this.open())
        this.closePanel({ returnFocus: false });
    });
    effect(() => {
      const rows = this.rows();
      const active = this.activeIndex();
      if (
        this.open() &&
        active !== null &&
        (!rows[active] || rows[active].disabled)
      ) {
        this.activeIndex.set(null);
        this.moveHighlightTo("first");
      }
    });
    effect(() => {
      // Forms own the value once a CVA is attached; do not also bind value in that mode.
      if (!this.formAttached()) this.currentValue.set(this.value());
    });
    // Один способ наполнения на экземпляр: массив и проекция не смешиваются.
    effect(() => {
      if (this.items().length > 0 && this.options().length > 0)
        throw new Error(
          "ds-select supports one filling way: [options] array or ds-select-item projection.",
        );
    });
    // Подсветка и отметки проецируемых пунктов управляются селектом.
    effect(() => {
      const active = this.activeIndex();
      const value = this.currentValue();
      for (const [index, row] of this.rows().entries()) {
        row.item?.highlighted.set(this.open() && index === active);
        row.item?.checkedMark.set(row.value === value);
      }
    });
  }

  ngDoCheck(): void {
    // Разрешаем NgControl после создания CVA, избегая циклической DI-зависимости.
    const control = this.injector.get(NgControl, null, { self: true })?.control;
    this.formRequired.set(control?.hasValidator(Validators.required) ?? false);
  }

  writeValue(value: unknown): void {
    this.formAttached.set(true);
    this.currentValue.set((value ?? null) as T | null);
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  /** @internal Вызывается только содержащим полем ds-form-field. */
  connect(
    descriptionId: string | null,
    invalid: boolean,
    labelId: string | null,
  ): void {
    this.descriptionId.set(descriptionId);
    this.invalid.set(invalid);
    this.labelId.set(labelId);
  }

  /** Переводит фокус на поле без раскрытия списка. */
  focus(): void {
    if (!this.disabled()) this.field().nativeElement.focus();
  }

  protected togglePanel(): void {
    if (this.disabled()) return;
    if (this.open()) this.closePanel({ returnFocus: true });
    else this.openPanel("first");
  }

  protected onFieldKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    const key = event.key;
    if (key === "Escape" && this.open()) {
      event.preventDefault();
      this.closePanel({ returnFocus: true });
      return;
    }
    if (key === "Tab") {
      if (this.open()) this.closePanel({ returnFocus: false });
      return;
    }
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      const step = key === "ArrowDown" ? 1 : -1;
      if (!this.open()) this.openPanel(step === 1 ? "first" : "last");
      else this.moveHighlight(step);
      return;
    }
    if (key === "Home" && this.open()) {
      event.preventDefault();
      this.moveHighlightTo("first");
      return;
    }
    if (key === "End" && this.open()) {
      event.preventDefault();
      this.moveHighlightTo("last");
      return;
    }
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      if (this.open()) this.chooseHighlighted();
      else this.openPanel("first");
    }
  }

  /** Клик по строкам панели: массив и проекция разбираются одной точкой. */
  protected onListClick(event: MouseEvent): void {
    if (this.disabled()) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const item = this.items().find((candidate) =>
      candidate.nativeElement.contains(target),
    );
    if (item) {
      if (item.disabled()) return;
      this.choose(item.value());
      return;
    }
    const rowElement = target.closest("[data-ds-select-row]");
    if (!rowElement) return;
    const row =
      this.rows()[Number(rowElement.getAttribute("data-ds-select-row"))];
    if (row && !row.disabled) this.choose(row.value);
  }

  protected onPanelClosed(): void {
    this.openState.set(false);
    this.activeIndex.set(null);
    this.touchedOnClose = true;
    this.onTouched();
  }

  protected onFieldBlur(): void {
    // Tab can close the panel before blur, an outside click can blur before close.
    if (!this.open() && !this.touchedOnClose) this.onTouched();
  }

  private choose(value: T): void {
    if (this.disabled()) return;
    this.currentValue.set(value);
    this.onChange(value);
    this.valueChange.emit(value);
    this.closePanel({ returnFocus: true });
  }

  private chooseHighlighted(): void {
    const index = this.activeIndex();
    if (index === null) return;
    const row = this.rows()[index];
    if (!row || row.disabled) return;
    this.choose(row.value);
  }

  private openPanel(position: "first" | "last"): void {
    this.panel().openAt(this.field().nativeElement);
    this.openState.set(true);
    this.touchedOnClose = false;
    // Подсветка на выбранном варианте, иначе на краю списка.
    const value = this.currentValue();
    const selectedIndex =
      value === null
        ? null
        : this.rows().findIndex((row) => row.value === value);
    if (
      selectedIndex !== null &&
      selectedIndex >= 0 &&
      !this.rows()[selectedIndex].disabled
    )
      this.activeIndex.set(selectedIndex);
    else this.moveHighlightTo(position);
  }

  private closePanel(options: { returnFocus: boolean }): void {
    this.panel().close(options);
  }

  private moveHighlight(step: 1 | -1): void {
    const total = this.rows().length;
    if (total === 0) return;
    const start = this.activeIndex() ?? (step === 1 ? -1 : total);
    for (let offset = 1; offset <= total; offset++) {
      const next = (start + step * offset + total) % total;
      if (!this.rows()[next].disabled) {
        this.activeIndex.set(next);
        return;
      }
    }
  }

  private moveHighlightTo(position: "first" | "last"): void {
    const enabled = this.rows()
      .map((row, index) => (row.disabled ? null : index))
      .filter((index): index is number => index !== null);
    if (enabled.length === 0) {
      this.activeIndex.set(null);
      return;
    }
    this.activeIndex.set(
      position === "first" ? enabled[0] : enabled[enabled.length - 1],
    );
  }
}
