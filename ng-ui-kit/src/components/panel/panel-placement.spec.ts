import {
  computePanelPlacement,
  DS_PANEL_GAP_PX,
  DS_PANEL_MARGIN_PX,
  DS_PANEL_MAX_HEIGHT_PX,
  DS_PANEL_MAX_WIDTH_PX,
} from './panel-placement';

describe('computePanelPlacement', () => {
  const viewport = { width: 1024, height: 768 };
  const base = {
    viewport,
    gapPx: DS_PANEL_GAP_PX,
    marginPx: DS_PANEL_MARGIN_PX,
    panel: { width: 200, height: 100 },
  };

  it('auto раскрывает панель снизу, пока снизу хватает места', () => {
    const anchor = new DOMRect(100, 300, 120, 40);
    const result = computePanelPlacement({ ...base, anchor, placement: 'auto' });
    expect(result.side).toBe('bottom');
    expect(result.top).toBe(anchor.bottom + DS_PANEL_GAP_PX);
    expect(result.left).toBe(anchor.left);
    expect(result.maxHeight).toBe(DS_PANEL_MAX_HEIGHT_PX);
    expect(result.maxWidth).toBe(DS_PANEL_MAX_WIDTH_PX);
  });

  it('auto переворачивает панель вверх, когда снизу не влезает, а сверху больше', () => {
    const anchor = new DOMRect(100, 700, 120, 40);
    const result = computePanelPlacement({ ...base, anchor, placement: 'auto', panel: { width: 200, height: 150 } });
    expect(result.side).toBe('top');
    expect(result.maxHeight).toBe(DS_PANEL_MAX_HEIGHT_PX);
  });

  it('auto остаётся снизу, если сверху места меньше', () => {
    const anchor = new DOMRect(100, 120, 120, 40);
    const result = computePanelPlacement({ ...base, anchor, placement: 'auto', panel: { width: 200, height: 400 } });
    expect(result.side).toBe('bottom');
    expect(result.top).toBe(anchor.bottom + DS_PANEL_GAP_PX);
  });

  it('явная сторона выбирается всегда, высота подрезается доступным местом', () => {
    const anchor = new DOMRect(100, 700, 120, 40);
    const result = computePanelPlacement({ ...base, anchor, placement: 'bottom' });
    expect(result.side).toBe('bottom');
    expect(result.top).toBe(anchor.bottom + DS_PANEL_GAP_PX);
    expect(result.maxHeight).toBe(viewport.height - DS_PANEL_MARGIN_PX - anchor.bottom - DS_PANEL_GAP_PX);
  });

  it('left ставит панель левее якоря, right — правее, по верхнему краю', () => {
    const anchor = new DOMRect(500, 300, 120, 40);
    const left = computePanelPlacement({ ...base, anchor, placement: 'left' });
    expect(left.side).toBe('left');
    expect(left.left).toBe(anchor.left - DS_PANEL_GAP_PX - 200);
    expect(left.top).toBe(anchor.top);

    const right = computePanelPlacement({ ...base, anchor, placement: 'right' });
    expect(right.side).toBe('right');
    expect(right.left).toBe(anchor.right + DS_PANEL_GAP_PX);
    expect(right.top).toBe(anchor.top);
  });

  it('не выпускает панель за края окна', () => {
    const anchor = new DOMRect(980, 300, 40, 40);
    const result = computePanelPlacement({ ...base, anchor, placement: 'auto' });
    expect(result.left).toBe(viewport.width - DS_PANEL_MARGIN_PX - 200);

    const offscreenAnchor = new DOMRect(500, 100, 120, 40);
    const top = computePanelPlacement({ ...base, anchor: offscreenAnchor, placement: 'top', panel: { width: 200, height: 700 } });
    expect(top.top).toBeGreaterThanOrEqual(DS_PANEL_MARGIN_PX);
    expect(top.maxHeight).toBeLessThanOrEqual(DS_PANEL_MAX_HEIGHT_PX);
  });

  it('пределы приложения сужают панель, но не сильнее доступного места', () => {
    const anchor = new DOMRect(100, 300, 120, 40);
    const limited = computePanelPlacement({ ...base, anchor, placement: 'auto', maxHeightPx: 100, maxWidthPx: 150 });
    expect(limited.maxHeight).toBe(100);
    expect(limited.maxWidth).toBe(150);
  });
});
