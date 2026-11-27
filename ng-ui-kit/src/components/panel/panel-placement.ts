/** Сторона раскрытия панели относительно якоря; auto — снизу с переворотом вверх. */
export type DsPanelPlacement = 'auto' | 'bottom' | 'top' | 'left' | 'right';

/** Исходные данные для расчёта положения панели. */
export interface DsPanelPlacementInput {
  readonly anchor: DOMRect;
  readonly panel: { readonly width: number; readonly height: number };
  readonly viewport: { readonly width: number; readonly height: number };
  readonly placement: DsPanelPlacement;
  readonly gapPx: number;
  readonly marginPx: number;
  /** Предел высоты от приложения; панель также ограничивается доступным местом. */
  readonly maxHeightPx?: number;
  /** Предел ширины от приложения; панель также ограничивается шириной экрана. */
  readonly maxWidthPx?: number;
}

/** Положение панели и пределы размеров; side — фактически выбранная сторона. */
export interface DsPanelPlacementResult {
  readonly left: number;
  readonly top: number;
  readonly maxHeight: number;
  readonly maxWidth: number;
  readonly side: Exclude<DsPanelPlacement, 'auto'>;
}

/** Зазор между якорем и панелью. */
export const DS_PANEL_GAP_PX = 4;
/** Отступ панели от краёв окна. */
export const DS_PANEL_MARGIN_PX = 8;
/** Дефолтный предел высоты раскрытой панели; длинное содержимое прокручивается. */
export const DS_PANEL_MAX_HEIGHT_PX = 400;
/** Дефолтный предел ширины раскрытой панели. */
export const DS_PANEL_MAX_WIDTH_PX = 640;

export function computePanelPlacement(input: DsPanelPlacementInput): DsPanelPlacementResult {
  const { anchor, panel, viewport, placement, gapPx, marginPx, maxHeightPx, maxWidthPx } = input;

  const spaceBelow = viewport.height - marginPx - anchor.bottom - gapPx;
  const spaceAbove = anchor.top - gapPx - marginPx;

  let side: DsPanelPlacementResult['side'];
  if (placement === 'auto') {
    // Auto: снизу, если влезает; иначе на сторону с большим запасом места.
    side = panel.height <= spaceBelow || spaceBelow >= spaceAbove ? 'bottom' : 'top';
  } else {
    side = placement;
  }

  const capHeight = Math.max(0, Math.min(maxHeightPx ?? DS_PANEL_MAX_HEIGHT_PX, viewport.height - marginPx * 2));
  const maxWidth = Math.max(0, Math.min(maxWidthPx ?? DS_PANEL_MAX_WIDTH_PX, viewport.width - marginPx * 2));

  const clamp = (value: number, min: number, max: number): number =>
    Math.min(Math.max(value, min), Math.max(min, max));

  if (side === 'left' || side === 'right') {
    // Боковые стороны: верхний край панели по верхнему краю якоря.
    const left =
      side === 'left'
        ? anchor.left - gapPx - panel.width
        : anchor.right + gapPx;
    return {
      left: clamp(left, marginPx, viewport.width - marginPx - panel.width),
      top: clamp(anchor.top, marginPx, viewport.height - marginPx - panel.height),
      maxHeight: Math.min(capHeight, Math.max(spaceAbove, spaceBelow) + gapPx * 2),
      maxWidth,
      side,
    };
  }

  const maxHeight = side === 'top' ? Math.min(capHeight, Math.max(0, spaceAbove)) : Math.min(capHeight, Math.max(0, spaceBelow));
  const top = side === 'top' ? Math.max(marginPx, anchor.top - gapPx - Math.min(panel.height, maxHeight)) : anchor.bottom + gapPx;
  const left = clamp(anchor.left, marginPx, viewport.width - marginPx - panel.width);
  return { left, top, maxHeight, maxWidth, side };
}
