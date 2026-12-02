import { DS_PANEL_GAP_PX as gap, DS_PANEL_MARGIN_PX as margin } from '../panel/panel-placement';

export type DsTooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const;
const sides: DsTooltipPlacement[] = ['top', 'bottom', 'left', 'right'];

/** Центрируем у якоря. Сначала пробуем заданную сторону, затем противоположную. */
export function placeTooltip(
  anchor: DOMRect,
  tip: DOMRect,
  viewport: { clientWidth: number; clientHeight: number },
  preferred: DsTooltipPlacement,
) {
  const { clientWidth: width, clientHeight: height } = viewport;
  const space = {
    top: anchor.top - margin - gap,
    bottom: height - margin - anchor.bottom - gap,
    left: anchor.left - margin - gap,
    right: width - margin - anchor.right - gap,
  };
  const fits = (side: DsTooltipPlacement) =>
    space[side] >= (side === 'top' || side === 'bottom' ? tip.height : tip.width);
  const bySpace = [...sides].sort((a, b) => space[b] - space[a]);
  const side = [preferred, opposite[preferred], ...bySpace].find(fits) ?? bySpace[0];
  let left = anchor.left + (anchor.width - tip.width) / 2;
  let top = anchor.top + (anchor.height - tip.height) / 2;
  switch (side) {
    case 'top':
      top = anchor.top - gap - tip.height;
      break;
    case 'bottom':
      top = anchor.bottom + gap;
      break;
    case 'left':
      left = anchor.left - gap - tip.width;
      break;
    case 'right':
      left = anchor.right + gap;
      break;
  }
  return {
    left: Math.max(margin, Math.min(left, width - margin - tip.width)),
    top: Math.max(margin, Math.min(top, height - margin - tip.height)),
  };
}
