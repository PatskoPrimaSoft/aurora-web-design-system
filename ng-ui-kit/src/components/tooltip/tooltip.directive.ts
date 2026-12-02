import {
  ComponentRef,
  DestroyRef,
  Directive,
  ElementRef,
  ViewContainerRef,
  effect,
  inject,
  input,
} from '@angular/core';
import { AURORA_ATTR } from '../../aurora-tokens';
import { placeTooltip, type DsTooltipPlacement } from './tooltip-placement';
import { TOOLTIP_DEFAULT_TEXT, TooltipSurfaceComponent } from './tooltip-surface.component';

export type { DsTooltipPlacement } from './tooltip-placement';
let nextId = 0;
const scopes = Object.values(AURORA_ATTR);
const visible = new WeakMap<Document, DsTooltipDirective>();

/** Короткое пояснение к фокусируемому элементу. Фокус всегда остаётся на якоре. */
@Directive({
  // FAB подключает эту же директиву через hostDirectives и открывает оба inputs.
  selector: '[dsTooltip]:not([dsFab])',
  host: {
    '(pointerenter)': 'enter($event)',
    '(pointerleave)': 'leave($event)',
    '(focus)': 'focus()',
    '(blur)': 'blur()',
    '(click)': 'dismiss()',
    '(pointercancel)': 'dismiss()',
  },
})
export class DsTooltipDirective {
  // Значение по умолчанию нужно только встроенному Tooltip; явный undefined отключает показ.
  readonly dsTooltip = input<string | null | undefined, string | null | undefined>(undefined, {
    transform: (value) => value ?? null,
  });
  readonly dsTooltipPlacement = input<DsTooltipPlacement>('bottom');

  private readonly anchor = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly view = inject(ViewContainerRef);
  private readonly defaultText = inject(TOOLTIP_DEFAULT_TEXT, { optional: true, self: true });
  private readonly id = 'ds-tooltip-' + nextId++;
  private surface?: ComponentRef<TooltipSurfaceComponent>;
  private hovering = false;
  private focused = false;
  private leaveTimer?: ReturnType<typeof setTimeout>;
  private watch?: AbortController;
  private resize?: ResizeObserver;
  private attributes?: MutationObserver;

  constructor() {
    effect(() => this.refresh(this.dsTooltip(), this.dsTooltipPlacement()));
    inject(DestroyRef).onDestroy(() => this.dismiss());
  }

  protected enter(event: PointerEvent): void {
    if (event.pointerType === 'touch') return;
    clearTimeout(this.leaveTimer);
    this.hovering = true;
    this.activate();
  }

  protected leave(event: PointerEvent): void {
    if (event.pointerType === 'touch') return;
    this.hovering = false;
    // Указатель может пересечь зазор между якорем и текстом.
    clearTimeout(this.leaveTimer);
    this.leaveTimer = setTimeout(() => this.closeIfIdle(), 120);
  }

  protected focus(): void {
    this.focused = true;
    this.activate();
  }

  protected blur(): void {
    this.focused = false;
    this.closeIfIdle();
  }

  private closeIfIdle(): void {
    if (!this.focused && !this.hovering) this.dismiss();
  }

  private activate(): void {
    if (!this.watch) {
      this.watch = new AbortController();
      const { signal } = this.watch;
      const win = this.anchor.ownerDocument.defaultView!;
      // Capture на окне обрабатывает Escape раньше меню, слушающего document.
      win.addEventListener(
        'keydown',
        (event) => {
          if (event.key !== 'Escape' || !this.surface) return;
          event.preventDefault();
          event.stopImmediatePropagation();
          this.dismiss();
        },
        { capture: true, signal },
      );
      win.addEventListener('scroll', this.update, { capture: true, signal });
      win.addEventListener('resize', this.update, { signal });
      this.resize = new ResizeObserver(this.update);
      this.resize.observe(this.anchor);
      this.attributes = new MutationObserver(this.update);
      // Контрол может обновить описание, локальную тему или состояние после получения фокуса.
      this.attributes.observe(this.anchor, { attributes: true });
    }
    this.update();
  }

  private readonly update = () => this.refresh(this.dsTooltip(), this.dsTooltipPlacement());

  private refresh(value: string | null | undefined, placement: DsTooltipPlacement): void {
    if (!this.watch) return;
    const text = (value === undefined ? this.defaultText?.() : value)?.trim();
    if (!text || this.anchor.matches(':disabled, [aria-disabled="true"], [aria-busy="true"]')) {
      this.hide();
      return;
    }
    const doc = this.anchor.ownerDocument;
    if (!this.surface) {
      visible.get(doc)?.dismiss();
      visible.set(doc, this);
      // Соседний узел пригоден и для input; текст не становится частью имени кнопки.
      this.surface = this.view.createComponent(TooltipSurfaceComponent);
      const tip: HTMLElement = this.surface.location.nativeElement;
      tip.id = this.id;
      tip.addEventListener('pointerenter', (event) => this.enter(event));
      tip.addEventListener('pointerleave', (event) => this.leave(event));
      this.resize?.observe(tip);
    }
    const tip: HTMLElement = this.surface.location.nativeElement;
    for (const attr of scopes) {
      const scope = this.anchor.getAttribute(attr);
      if (scope === null) tip.removeAttribute(attr);
      else tip.setAttribute(attr, scope);
    }
    if (tip.textContent !== text) tip.textContent = text;
    if (!tip.matches(':popover-open')) tip.showPopover();
    this.describe(true);
    const { left, top } = placeTooltip(
      this.anchor.getBoundingClientRect(),
      tip.getBoundingClientRect(),
      doc.documentElement,
      placement,
    );
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }

  private describe(open: boolean): void {
    const ids = (this.anchor.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
    if (ids.includes(this.id) === open) return;
    const description = open ? [...ids, this.id] : ids.filter((id) => id !== this.id);
    if (description.length) this.anchor.setAttribute('aria-describedby', description.join(' '));
    else this.anchor.removeAttribute('aria-describedby');
  }

  private hide(): void {
    if (!this.surface) return;
    const tip: HTMLElement = this.surface.location.nativeElement;
    this.resize?.unobserve(tip);
    this.describe(false);
    this.surface.destroy();
    this.surface = undefined;
    visible.delete(this.anchor.ownerDocument);
  }

  protected dismiss(): void {
    clearTimeout(this.leaveTimer);
    this.focused = this.hovering = false;
    this.watch?.abort();
    this.watch = undefined;
    this.resize?.disconnect();
    this.attributes?.disconnect();
    this.hide();
  }
}
