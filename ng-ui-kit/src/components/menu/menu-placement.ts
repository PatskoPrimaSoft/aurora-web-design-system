/** Край привязки панели меню к триггеру. */
export type DsMenuAlign = 'start' | 'end';

/** Исходные данные для расчёта положения панели меню. */
export interface DsMenuPlacementInput {
  readonly anchor: DOMRect;
  readonly panel: { readonly width: number; readonly height: number };
  readonly viewport: { readonly width: number; readonly height: number };
  readonly align: DsMenuAlign;
  readonly gapPx: number;
  readonly marginPx: number;
  /** Предел высоты панели от приложения; панель ограничивается и доступным местом. */
  readonly maxHeightPx?: number;
}

/** Положение панели и предел высоты; expandedUp сообщает о раскрытии вверх. */
export interface DsMenuPlacement {
  readonly left: number;
  readonly top: number;
  readonly maxHeight: number;
  readonly expandedUp: boolean;
}

/** Зазор между триггером и панелью. */
export const DS_MENU_GAP_PX = 4;
/** Отступ панели от краёв окна. */
export const DS_MENU_VIEWPORT_MARGIN_PX = 8;
/** Предел высоты раскрытой панели; длинный список прокручивается внутри. */
export const DS_MENU_MAX_HEIGHT_PX = 320;

export function computeMenuPlacement(input: DsMenuPlacementInput): DsMenuPlacement {
  const { anchor, panel, viewport, align, gapPx, marginPx, maxHeightPx } = input;
  const spaceBelow = viewport.height - marginPx - anchor.bottom - gapPx;
  const spaceAbove = anchor.top - gapPx - marginPx;
  // Вверх панель раскрывается, только когда снизу не хватает, а сверху места больше.
  const expandedUp = panel.height > spaceBelow && spaceAbove > spaceBelow;
  const available = expandedUp ? spaceAbove : spaceBelow;
  const maxHeight = Math.max(0, Math.min(maxHeightPx ?? DS_MENU_MAX_HEIGHT_PX, available));
  const visibleHeight = Math.min(panel.height, maxHeight);
  const top = expandedUp
    ? Math.max(marginPx, anchor.top - gapPx - visibleHeight)
    : anchor.bottom + gapPx;
  const wantedLeft = align === 'end' ? anchor.right - panel.width : anchor.left;
  const maxLeft = Math.max(marginPx, viewport.width - marginPx - panel.width);
  return { left: Math.min(Math.max(wantedLeft, marginPx), maxLeft), top, maxHeight, expandedUp };
}
