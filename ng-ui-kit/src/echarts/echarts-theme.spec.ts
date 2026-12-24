import { auroraChartChrome, auroraWatchScopes } from '../echarts';

describe('Angular ECharts', () => {
  let panel: HTMLElement;
  let chart: HTMLElement;

  beforeEach(() => {
    panel = document.createElement('section');
    chart = document.createElement('div');
    panel.append(chart);
    document.body.append(panel);
  });

  afterEach(() => panel.remove());

  it('reads inherited tokens and local overrides each time the chart is drawn', () => {
    panel.style.setProperty('--ds-series-1', 'first');
    panel.style.setProperty('--ds-series-8', 'last');
    panel.style.setProperty('--ds-chart-label', 'inherited');
    chart.style.setProperty('--ds-chart-line-w', '3px');
    chart.style.setProperty('--ds-radius-xs', '6px');

    const initial = auroraChartChrome(chart);
    expect(initial.color.length).toBe(8);
    expect(initial.color[0]).toBe('first');
    expect(initial.color[7]).toBe('last');
    expect(initial.xAxis.axisLabel).toEqual(jasmine.objectContaining({ color: 'inherited' }));
    expect(initial.lineDefaults).toEqual(jasmine.objectContaining({
      lineStyle: { width: 3 },
      connectNulls: false,
    }));
    expect(initial.barDefaults).toEqual(jasmine.objectContaining({
      itemStyle: { borderRadius: [6, 6, 0, 0] },
    }));

    chart.style.setProperty('--ds-series-1', 'local');
    const updated = auroraChartChrome(chart, { zoom: true });
    expect(updated.color[0]).toBe('local');
    expect(initial.color[0]).toBe('first');
    expect(initial.grid.bottom).toBe(24);
    expect(updated.grid.bottom).toBe(44);
  });

  it('observes scope attributes on the chart and its ancestors until disconnected', async () => {
    // В Zone.js микрозадачи Promise могут завершиться до вызова MutationObserver.
    const nextTask = () => new Promise<void>(resolve => setTimeout(resolve, 0));
    const onChange = jasmine.createSpy('onChange');
    const stop = auroraWatchScopes(chart, onChange);
    try {
      panel.dataset.dsTheme = 'RED2';
      await nextTask();
      chart.dataset.dsDensity = 'compact';
      await nextTask();
      panel.dataset.dsAppearance = 'dark';
      await nextTask();
      expect(onChange).toHaveBeenCalledTimes(3);
      panel.classList.add('unrelated');
      await nextTask();
      expect(onChange).toHaveBeenCalledTimes(3);
    } finally {
      stop();
    }
    panel.dataset.dsTheme = 'DEFAULT';
    await nextTask();
    expect(onChange).toHaveBeenCalledTimes(3);
  });
});
