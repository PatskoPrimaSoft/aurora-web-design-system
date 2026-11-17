import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  ViewEncapsulation,
  contentChildren,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { DsMenuItemDirective } from './menu-item.directive';
import {
  computeMenuPlacement,
  DS_MENU_GAP_PX,
  DS_MENU_VIEWPORT_MARGIN_PX,
  type DsMenuAlign,
} from './menu-placement';

let nextMenuPanelId = 0;

/**
 * Панель меню: список действий или одиночный выбор с проекцией пунктов.
 * Раскрывается в верхнем слое браузера (Popover API): панель не обрезается
 * контейнерами, первый Escape достаётся меню, клик мимо закрывает панель.
 */
@Component({
  selector: 'ds-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
  host: { 'data-ds-menu': '' },
})
export class DsMenuComponent {
  /** Край привязки панели к триггеру. */
  readonly align = input<DsMenuAlign>('start');
  /** Предел высоты панели в px; дополнительно ограничивается доступным местом. */
  readonly maxHeight = input<number | undefined>(undefined);
  /** Доступное имя панели; по умолчанию имя берётся от триггера. */
  readonly menuLabel = input<string>();

  /** Открытое состояние; источник истины — нативное состояние popover. */
  readonly open = signal(false);
  readonly panelId = 'ds-menu-panel-' + nextMenuPanelId++;

  protected readonly layer = viewChild.required<ElementRef<HTMLDivElement>>('layer');
  protected readonly items = contentChildren(DsMenuItemDirective);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  private readonly activeIndex = signal<number | null>(null);
  protected readonly triggerId = signal<string | null>(null);
  private triggerElement: HTMLElement | null = null;
  private typeaheadBuffer = '';
  private typeaheadTime = 0;
  private detachViewport: (() => void) | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.detachViewport?.());
  }

  /** Регистрация триггера: источник доступного имени и точки привязки. */
  registerTrigger(element: HTMLElement): void {
    this.triggerElement = element;
    this.triggerId.set(element.id);
  }

  /** Снятие триггера при смене привязки или удалении кнопки. */
  unregisterTrigger(element: HTMLElement): void {
    if (this.triggerElement !== element) return;
    this.triggerElement = null;
    this.triggerId.set(null);
  }

  /** Открыть меню и поместить фокус на первый или последний доступный пункт. */
  openAt(position: 'first' | 'last'): void {
    if (!this.triggerElement) return;
    if (this.open()) {
      this.focusAt(position);
      return;
    }
    const layer = this.layer().nativeElement;
    layer.showPopover();
    this.open.set(true);
    this.attachViewportListeners(layer);
    this.reposition(layer);
    this.focusAt(position);
  }

  /** Закрыть меню; returnFocus возвращает фокус на триггер. */
  close(options: { returnFocus: boolean }): void {
    if (!this.open()) return;
    this.layer().nativeElement.hidePopover();
    this.open.set(false);
    this.detachViewportListeners();
    if (options.returnFocus) this.triggerElement?.focus();
  }

  /** Переключить состояние; при открытии фокус идёт на указанный край списка. */
  toggle(position: 'first' | 'last'): void {
    if (this.open()) this.close({ returnFocus: false });
    else this.openAt(position);
  }

  protected onNativeToggle(event: Event): void {
    const isOpen = (event as ToggleEvent).newState === 'open';
    this.open.set(isOpen);
    if (isOpen) return;
    this.detachViewportListeners();
    // Light dismiss обычно возвращает фокус сам; подстраховка на случай body.
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (!active || active === document.body) this.triggerElement?.focus();
    });
  }

  protected onLayerClick(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (!target || target.closest('[data-ds-menu-divider]')) return;
    const item = this.items().find((candidate) => candidate.nativeElement.contains(target));
    // Недоступный пункт — в том числе по aria-disabled — не отвечает и не закрывает меню.
    if (!item || item.disabled) return;
    // Обработчики приложения на пункте уже выполнены: выбор закрывает меню.
    this.close({ returnFocus: true });
  }

  protected onLayerKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.moveFocus(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.moveFocus(-1);
        break;
      case 'Home':
        event.preventDefault();
        this.focusAt('first');
        break;
      case 'End':
        event.preventDefault();
        this.focusAt('last');
        break;
      case ' ':
        // Space на кнопке не прокручивает страницу, а активация происходит на
        // keyup: preventDefault здесь отменил бы выбор, поэтому пункт не делаем.
        break;
      case 'Tab':
        // Tab закрывает меню; фокус возвращается на триггер, и обход страницы
        // продолжается от него (браузер доводит Tab до следующего элемента).
        this.close({ returnFocus: true });
        break;
      default:
        if (this.typeaheadFocus(event)) event.preventDefault();
    }
  }

  private focusAt(position: 'first' | 'last'): void {
    const enabled = this.enabledIndices();
    if (enabled.length === 0) return;
    this.focusIndex(position === 'first' ? enabled[0] : enabled[enabled.length - 1]);
  }

  private focusIndex(index: number): void {
    this.items()[index].nativeElement.focus();
    this.activeIndex.set(index);
  }

  /** Стрелки перемещают фокус по кругу, пропуская недоступные пункты. */
  private moveFocus(step: 1 | -1): void {
    const total = this.items().length;
    if (total === 0) return;
    const start = this.activeIndex() ?? (step === 1 ? -1 : total);
    for (let offset = 1; offset <= total; offset++) {
      const next = (start + step * offset + total) % total;
      if (!this.items()[next].disabled) {
        this.focusIndex(next);
        return;
      }
    }
  }

  /** Ввод первых букв переводит фокус на совпадающую подпись. */
  private typeaheadFocus(event: KeyboardEvent): boolean {
    if (event.key.length !== 1 || event.ctrlKey || event.altKey || event.metaKey) return false;
    const now = Date.now();
    // Повтор той же буквы перебирает совпадения, поэтому буфер остаётся длиной 1.
    this.typeaheadBuffer =
      now - this.typeaheadTime > 500 || this.typeaheadBuffer === event.key
        ? event.key
        : this.typeaheadBuffer + event.key;
    this.typeaheadTime = now;
    const query = this.typeaheadBuffer.toLowerCase();
    const matches: number[] = [];
    this.items().forEach((item, index) => {
      if (!item.disabled && item.label.toLowerCase().startsWith(query)) matches.push(index);
    });
    if (matches.length === 0) return false;
    const current = this.activeIndex();
    // Повтор одной буквы перебирает совпадения; новый запрос ищет после активного.
    const repeating = this.typeaheadBuffer.length === 1 && current !== null && matches.includes(current);
    const index = repeating
      ? matches[(matches.indexOf(current) + 1) % matches.length]
      : (matches.find((match) => match > (current ?? -1)) ?? matches[0]);
    this.focusIndex(index);
    return true;
  }

  private enabledIndices(): number[] {
    return this.items()
      .map((item, index) => (item.disabled ? null : index))
      .filter((index): index is number => index !== null);
  }

  private attachViewportListeners(layer: HTMLDivElement): void {
    this.detachViewportListeners();
    this.zone.runOutsideAngular(() => {
      // Скролл внутри самой панели не двигает триггер: его пересчёт сбрасывал бы
      // высоту и дёргал прокрутку под курсором. Реагируем только на внешний скролл.
      const reposition = (event: Event) => {
        const target = event.target;
        if (target === layer || (target instanceof Node && layer.contains(target))) return;
        this.reposition(layer);
      };
      document.addEventListener('scroll', reposition, true);
      window.addEventListener('resize', reposition);
      // Позиция для стрелок следует за реальным фокусом: любой способ установки
      // фокуса на пункт синхронизирует активный индекс.
      layer.addEventListener('focusin', this.onLayerFocusin);
      // Первый Escape достаётся меню и не доходит до слоёв под ним.
      document.addEventListener('keydown', this.onDocumentKeydown, true);
      this.detachViewport = () => {
        document.removeEventListener('scroll', reposition, true);
        window.removeEventListener('resize', reposition);
        layer.removeEventListener('focusin', this.onLayerFocusin);
        document.removeEventListener('keydown', this.onDocumentKeydown, true);
      };
    });
  }

  private detachViewportListeners(): void {
    this.detachViewport?.();
    this.detachViewport = null;
  }

  private readonly onLayerFocusin = (event: FocusEvent): void => {
    const index = this.items().findIndex((item) => item.nativeElement === event.target);
    if (index >= 0) this.activeIndex.set(index);
  };

  private readonly onDocumentKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    // Первый Escape достаётся меню целиком: preventDefault отменяет нативное
    // закрытие popover и dialog, stopImmediatePropagation не пускает нажатие
    // к остальным слушателям документа, включая обработчики приложения.
    event.preventDefault();
    event.stopImmediatePropagation();
    this.close({ returnFocus: true });
  };

  /** Показ и позиционирование в одном таске: кадра без стилей не бывает. */
  private reposition(layer: HTMLDivElement): void {
    const trigger = this.triggerElement;
    if (!trigger) return;
    const anchor = trigger.getBoundingClientRect();
    layer.style.minWidth = `${anchor.width}px`;
    // Естественная высота для расчёта; лимит возвращается сразу же ниже.
    layer.style.maxHeight = 'none';
    const placement = computeMenuPlacement({
      anchor,
      panel: { width: layer.offsetWidth, height: layer.offsetHeight },
      viewport: { width: window.innerWidth, height: window.innerHeight },
      align: this.align(),
      gapPx: DS_MENU_GAP_PX,
      marginPx: DS_MENU_VIEWPORT_MARGIN_PX,
      maxHeightPx: this.maxHeight(),
    });
    layer.style.left = `${placement.left}px`;
    layer.style.top = `${placement.top}px`;
    layer.style.maxHeight = `${placement.maxHeight}px`;
  }
}
