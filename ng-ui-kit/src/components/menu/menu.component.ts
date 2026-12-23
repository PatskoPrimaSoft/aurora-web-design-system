import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  effect,
  input,
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from "@angular/core";
import { DsIconComponent } from "../icon/icon.component";
import { DsPanelComponent } from "../panel/panel.component";
import { DsMenuItemDirective } from "./menu-item.directive";

let nextMenuListId = 0;

/** Пункт меню, заданный данными; id обязателен и возвращается в itemActivated. */
export interface DsMenuItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  readonly disabled?: boolean;
  readonly danger?: boolean;
  /** Отметка «текущий вариант» — только отображение; состояние хранит приложение. */
  readonly checked?: boolean;
}

interface MenuRow {
  readonly id: string;
  readonly label: string;
  readonly icon: string | null;
  readonly disabled: boolean;
  readonly danger: boolean;
  readonly checked: boolean | undefined;
  /** Пункт проекции; для строк из массива отсутствует. */
  readonly item: DsMenuItemDirective | null;
  readonly elementId: string;
}

/**
 * Меню: список действий, раскрывающийся у триггера. Пункты задаются массивом
 * items либо проекцией ds-menu-item — один способ наполнения на экземпляр.
 * Активация пункта (клик или Enter) поднимает itemActivated и закрывает меню;
 * логика действия — за приложением. Панель — общая ds-panel: верхний слой,
 * первый Escape достаётся меню, клик мимо закрывает.
 */
@Component({
  selector: "ds-menu",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  imports: [DsIconComponent, DsPanelComponent],
  templateUrl: "./menu.component.html",
  styleUrl: "./menu.component.css",
  host: {
    "data-ds-menu": "",
  },
})
export class DsMenuComponent {
  /** Пункты данными; альтернатива — проекция ds-menu-item. */
  readonly items = input<readonly DsMenuItem[]>();
  /** Активация пункта: id из модели или нативный id кнопки проекции. */
  readonly itemActivated = output<string>();

  /** Открытое состояние; источник истины — нативное состояние панели. */
  private readonly openState = signal(false);
  readonly open = this.openState.asReadonly();

  protected readonly projected = contentChildren(DsMenuItemDirective);
  private readonly panel = viewChild.required(DsPanelComponent);

  /** @internal Связь с кнопкой через aria-controls. */
  readonly listId = `ds-menu-list-${nextMenuListId++}`;

  protected readonly triggerId = signal<string | null>(null);
  protected readonly activeIndex = signal<number | null>(null);
  private triggerElement: HTMLElement | null = null;
  private typeaheadBuffer = "";
  private typeaheadTime = 0;

  /** Нормализованные пункты: из массива или из проекции ds-menu-item. */
  protected readonly rows = computed<MenuRow[]>(() => {
    const projected = this.projected();
    if (projected.length > 0) {
      return projected.map((item, index) => ({
        id: item.itemId,
        // Проецируемые подпись и блокировка меняются независимо от contentChildren.
        get label() { return item.label; },
        icon: null,
        get disabled() { return item.disabled; },
        danger: item.danger(),
        checked: item.checked(),
        item,
        elementId:
          item.nativeElement.id || `${this.listId}-item-${index}`,
      }));
    }
    return (this.items() ?? []).map((item, index) => ({
      id: item.id,
      label: item.label,
      icon: item.icon ?? null,
      disabled: item.disabled === true,
      danger: item.danger === true,
      checked: item.checked,
      item: null,
      elementId: `${this.listId}-item-${index}`,
    }));
  });

  protected readonly activeDescendant = computed<string | null>(() => {
    const index = this.activeIndex();
    if (!this.open() || index === null) return null;
    return this.rows()[index]?.elementId ?? null;
  });

  constructor() {
    // Один способ наполнения на экземпляр: массив и проекция не смешиваются.
    effect(() => {
      if (this.projected().length > 0 && (this.items()?.length ?? 0) > 0) {
        throw new Error(
          "ds-menu supports one filling way: [items] array or ds-menu-item projection.",
        );
      }
    });
  }

  /** @internal Регистрация якоря для программного открытия. */
  registerTrigger(element: HTMLElement): () => void {
    if (!this.triggerElement) this.setTrigger(element);
    return () => {
      if (this.triggerElement !== element) return;
      this.close({ returnFocus: false });
      this.setTrigger(null);
    };
  }

  /** @internal Только кнопка, открывшая меню, получает aria-expanded. */
  isOpenFor(element: HTMLElement): boolean {
    return this.open() && this.triggerId() === element.id;
  }

  private setTrigger(element: HTMLElement | null): void {
    this.triggerElement = element;
    this.triggerId.set(element?.id ?? null);
  }

  /** Открыть меню и поместить фокус на первый или последний доступный пункт. */
  openAt(position: "first" | "last", trigger?: HTMLElement): void {
    if (trigger) this.setTrigger(trigger);
    if (!this.triggerElement) return;
    this.panel().openAt(this.triggerElement);
    this.openState.set(true);
    this.focusAt(position);
  }

  /** Закрыть меню; returnFocus возвращает фокус на триггер. */
  close(options: { returnFocus?: boolean } = {}): void {
    if (!this.open()) return;
    const returnFocus = options.returnFocus ?? true;
    this.panel().close({ returnFocus });
    this.markClosed();
  }

  /** Открыть или закрыть меню у триггера. */
  toggle(position: "first" | "last", trigger?: HTMLElement): void {
    if (this.open() && (!trigger || trigger === this.triggerElement))
      this.close({ returnFocus: false });
    else this.openAt(position, trigger);
  }

  protected onPanelClosed(): void {
    this.markClosed();
  }

  /** Клик по пунктам панели: массив и проекция разбираются одной точкой. */
  protected onItemsClick(event: MouseEvent): void {
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest("[data-ds-menu-divider]")) return;
    const item = this.projected().find((candidate) =>
      candidate.nativeElement.contains(target),
    );
    if (item) {
      this.activate(item.itemId, item.disabled);
      return;
    }
    const rowElement = target.closest("[data-ds-menu-row]");
    if (!rowElement) return;
    const row =
      this.rows()[Number(rowElement.getAttribute("data-ds-menu-row"))];
    if (row) this.activate(row.id, row.disabled);
  }

  /** Стрелки и поиск по буквам продолжают навигацию от фактического фокуса. */
  protected onItemsFocusIn({ target }: FocusEvent): void {
    if (!(target instanceof HTMLButtonElement)) return;
    const index = this.rows().findIndex((row) =>
      row.item ? row.item.nativeElement === target : row.elementId === target.id,
    );
    if (index >= 0) this.activeIndex.set(index);
  }

  protected onItemsKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        this.moveFocus(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        this.moveFocus(-1);
        break;
      case "Home":
        event.preventDefault();
        this.focusAt("first");
        break;
      case "End":
        event.preventDefault();
        this.focusAt("last");
        break;
      case " ":
        // Нативная кнопка сама активируется по Space; отмена keydown подавит клик.
        break;
      case "Tab":
        // Tab закрывает меню; обход страницы продолжается от триггера.
        this.close({ returnFocus: true });
        break;
      default:
        if (this.typeaheadFocus(event)) event.preventDefault();
    }
  }

  private markClosed(): void {
    if (!this.open()) return;
    this.openState.set(false);
    this.activeIndex.set(null);
    this.typeaheadBuffer = "";
  }

  private rowElement(row: MenuRow): HTMLElement | null {
    if (row.item) return row.item.nativeElement;
    return this.panel().element.querySelector(`[id="${row.elementId}"]`);
  }

  private focusAt(position: "first" | "last"): void {
    const enabled = this.rows()
      .map((row, index) => (row.disabled ? null : index))
      .filter((index): index is number => index !== null);
    if (enabled.length === 0) return;
    this.focusIndex(
      position === "first" ? enabled[0] : enabled[enabled.length - 1],
    );
  }

  private focusIndex(index: number): void {
    const row = this.rows()[index];
    const element = this.rowElement(row);
    if (!element) return;
    element.focus();
    this.activeIndex.set(index);
  }

  /** Стрелки перемещают фокус по кругу, пропуская недоступные пункты. */
  private moveFocus(step: 1 | -1): void {
    const total = this.rows().length;
    if (total === 0) return;
    const start = this.activeIndex() ?? (step === 1 ? -1 : total);
    for (let offset = 1; offset <= total; offset++) {
      const next = (start + step * offset + total) % total;
      if (!this.rows()[next].disabled) {
        this.focusIndex(next);
        return;
      }
    }
  }

  /** Ввод первых букв переводит фокус на совпадающую подпись. */
  private typeaheadFocus(event: KeyboardEvent): boolean {
    if (
      event.key.length !== 1 ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey
    )
      return false;
    const now = Date.now();
    // Повтор той же буквы перебирает совпадения, поэтому буфер остаётся длиной 1.
    this.typeaheadBuffer =
      now - this.typeaheadTime > 500 || this.typeaheadBuffer === event.key
        ? event.key
        : this.typeaheadBuffer + event.key;
    this.typeaheadTime = now;
    const query = this.typeaheadBuffer.toLowerCase();
    const matches: number[] = [];
    this.rows().forEach((row, index) => {
      if (!row.disabled && row.label.toLowerCase().startsWith(query))
        matches.push(index);
    });
    if (matches.length === 0) return false;
    const current = this.activeIndex();
    const repeating =
      this.typeaheadBuffer.length === 1 &&
      current !== null &&
      matches.includes(current);
    const index = repeating
      ? matches[(matches.indexOf(current) + 1) % matches.length]
      : (matches.find((match) => match > (current ?? -1)) ?? matches[0]);
    this.focusIndex(index);
    return true;
  }

  private activate(id: string, disabled: boolean): void {
    if (disabled) return;
    // Обработчики приложения на пункте уже выполнены: выбор закрывает меню.
    this.itemActivated.emit(id);
    this.close({ returnFocus: true });
  }
}
