import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  computed,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  ViewEncapsulation,
} from "@angular/core";
import {
  computePanelPlacement,
  DS_PANEL_GAP_PX,
  DS_PANEL_MARGIN_PX,
  type DsPanelPlacement,
} from "./panel-placement";

let nextPanelId = 0;
// Порядок открытия, а не порядок регистрации document-слушателей определяет Escape.
const openPanels: DsPanelComponent[] = [];

/**
 * Всплывающая панель: область поверх всего контента, привязанная к якорю.
 * Содержимое задаётся проекцией — панель не знает, что внутри.
 *
 * Открывается методами openAt()/toggle() либо нативным инвокером
 * (атрибут popovertarget, который ставит директива dsTrigger). Закрытие:
 * Escape, клик мимо панели и якоря, программный close(). Клик внутри панели
 * её не закрывает. При закрытии фокус возвращается на якорь.
 */
@Component({
  selector: "ds-panel",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: "./panel.component.html",
  styleUrl: "./panel.component.css",
  host: {
    popover: "auto",
    "(toggle)": "onNativeToggle($event)",
    "[attr.id]": "actualId()",
  },
})
export class DsPanelComponent {
  /** Сторона раскрытия; auto — снизу, не влезла — вверх. */
  readonly placement = input<DsPanelPlacement>("auto");
  /** Предел высоты в px; также ограничивается доступным местом экрана. */
  readonly maxHeight = input<number | undefined, unknown>(undefined, {
    transform: numberAttribute,
  });
  /** Предел ширины в px; также ограничивается шириной экрана. */
  readonly maxWidth = input<number | undefined, unknown>(undefined, {
    transform: numberAttribute,
  });
  /** Управляемое состояние; источник истины — нативное состояние popover. */
  readonly open = signal(false);

  readonly opened = output<void>();
  readonly closed = output<void>();

  /** Стабильный ID: сборки передают свой, иначе генерируется. */
  readonly panelId = input<string>();
  readonly actualId = computed(
    () => this.panelId() || `ds-panel-${nextPanelId++}`,
  );

  /** Хост-элемент панели: для точечных запросов сборок (например, фокус пункта). */
  get element(): HTMLElement {
    return this.host.nativeElement;
  }

  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private anchor: HTMLElement | null = null;
  private detachViewport: (() => void) | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.detachViewport?.();
      this.removeFromOpenPanels();
    });
  }

  /** Элемент-якорь для триггеров: панель прижмётся к нему при открытии. */
  registerAnchor(element: HTMLElement): void {
    this.anchor = element;
  }

  /** Открыть панель у якоря; без якоря используется зарегистрированный. */
  openAt(anchor?: HTMLElement): void {
    if (anchor) this.anchor = anchor;
    if (!this.anchor) return;
    if (this.host.nativeElement.matches(":popover-open")) {
      this.reposition();
      return;
    }
    // Нативный клик мимо мог скрыть панель до доставки toggle.
    if (this.open()) this.markClosed();
    this.host.nativeElement.showPopover();
    this.markOpened();
  }

  /** Закрыть панель; returnFocus возвращает фокус на якорь. */
  close(options: { returnFocus?: boolean } = {}): void {
    const layer = this.host.nativeElement;
    if (!layer.matches(":popover-open")) return;
    const returnFocus = options.returnFocus ?? true;
    layer.hidePopover();
    this.syncNativeState();
    if (returnFocus) this.anchor?.focus();
  }

  /** Открыть или закрыть панель у якоря. */
  toggle(anchor?: HTMLElement): void {
    if (this.host.nativeElement.matches(":popover-open")) this.close();
    else this.openAt(anchor);
  }

  /** Открыта ли панель: нативное состояние popover. */
  isOpen(): boolean {
    return this.host.nativeElement.matches(":popover-open");
  }

  /** Синхронная фиксация открытия: сигнал, событие, слушатели, позиция. */
  private markOpened(): void {
    if (this.open()) return;
    this.open.set(true);
    openPanels.push(this);
    this.attachViewportListeners();
    this.reposition();
    this.opened.emit();
  }

  /** Синхронная фиксация закрытия: сигнал, событие, очистка. */
  private markClosed(): void {
    const wasOpen = this.open();
    this.open.set(false);
    this.removeFromOpenPanels();
    this.host.nativeElement.removeAttribute("data-positioned");
    if (!wasOpen) return;
    this.detachViewportListeners();
    this.closed.emit();
  }

  protected onNativeToggle(_event: Event): void {
    // toggle доставляется задачей и может быть объединён с последующими переходами.
    this.syncNativeState();
  }

  private syncNativeState(): void {
    if (this.isOpen()) this.markOpened();
    else this.markClosed();
  }

  private removeFromOpenPanels(): void {
    const index = openPanels.indexOf(this);
    if (index >= 0) openPanels.splice(index, 1);
  }

  /** Показ и позиционирование в одном таске: кадра без стилей не бывает. */
  private reposition(): void {
    const layer = this.host.nativeElement;
    const anchorRect = this.anchor?.getBoundingClientRect();
    if (!anchorRect) return;
    layer.style.maxWidth = "none";
    layer.style.maxHeight = "none";
    const result = computePanelPlacement({
      anchor: anchorRect,
      panel: { width: layer.offsetWidth, height: layer.offsetHeight },
      viewport: { width: window.innerWidth, height: window.innerHeight },
      placement: this.placement(),
      gapPx: DS_PANEL_GAP_PX,
      marginPx: DS_PANEL_MARGIN_PX,
      maxHeightPx: Number.isFinite(this.maxHeight())
        ? this.maxHeight()
        : undefined,
      maxWidthPx: Number.isFinite(this.maxWidth())
        ? this.maxWidth()
        : undefined,
    });
    layer.style.left = `${result.left}px`;
    layer.style.top = `${result.top}px`;
    layer.style.maxHeight = `${result.maxHeight}px`;
    layer.style.maxWidth = `${result.maxWidth}px`;
    // Панель не уже якоря: у выпадашек список не у́же закрывого поля.
    layer.style.minWidth = `${anchorRect.width}px`;
    layer.setAttribute("data-positioned", "");
  }

  private attachViewportListeners(): void {
    this.detachViewportListeners();
    const layer = this.host.nativeElement;
    this.zone.runOutsideAngular(() => {
      const reposition = (event: Event) => {
        const target = event.target;
        // Скролл внутри самой панели не двигает якорь: не пересчитываем позицию.
        if (
          target === layer ||
          (target instanceof Node && layer.contains(target))
        )
          return;
        this.reposition();
      };
      document.addEventListener("scroll", reposition, true);
      window.addEventListener("resize", reposition);
      // Первый Escape достаётся верхнюю панель: нативное закрытие dialog/popover
      // под ней не срабатывает, слушатели приложения событие не получают.
      document.addEventListener("keydown", this.onDocumentKeydown, true);
      this.detachViewport = () => {
        document.removeEventListener("scroll", reposition, true);
        window.removeEventListener("resize", reposition);
        document.removeEventListener("keydown", this.onDocumentKeydown, true);
      };
    });
  }

  private detachViewportListeners(): void {
    this.detachViewport?.();
    this.detachViewport = null;
  }

  private readonly onDocumentKeydown = (event: KeyboardEvent): void => {
    if (event.key !== "Escape" || openPanels[openPanels.length - 1] !== this)
      return;
    event.preventDefault();
    event.stopImmediatePropagation();
    this.close({ returnFocus: true });
  };
}
