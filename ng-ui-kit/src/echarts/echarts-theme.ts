import type { EChartsOption } from 'echarts/types/dist/echarts';
import type { BarSeriesOption, LineSeriesOption } from 'echarts/charts';

export interface AuroraChartChrome {
  color: string[];
  textStyle: Record<string, unknown>;
  grid: Record<string, unknown>;
  xAxis: Record<string, unknown>;
  yAxis: Record<string, unknown>;
  tooltip: Record<string, unknown>;
  legend: Record<string, unknown>;
  dataZoom: EChartsOption['dataZoom'];
  animation: boolean;
  [key: string]: unknown;
}

function readChartTokens(host: HTMLElement) {
  const styles = getComputedStyle(host);
  const token = (name: string) => styles.getPropertyValue('--ds-' + name).trim();
  return {
    series: Array.from({ length: 8 }, (_, index) => token('series-' + (index + 1))),
    foreground: token('fg'),
    border: token('border'),
    sans: token('font-sans'),
    mono: token('font-mono'),
    label: token('chart-label'),
    axis: token('chart-axis'),
    grid: token('chart-grid'),
    crosshair: token('chart-crosshair'),
    marker: token('chart-marker-stroke'),
    lineWidth: parseFloat(token('chart-line-w')) || 2,
    barRadius: parseFloat(token('radius-xs')) || 4,
    tooltipBackground: token('chart-tooltip-bg'),
    tooltipColor: token('chart-tooltip-fg'),
    tooltipRadius: token('radius-md') || '8px',
    tooltipShadow: token('shadow-md') || 'none',
    zoomBackground: token('chart-zoom-bg'),
    zoomFill: token('chart-zoom-window'),
    zoomHandle: token('chart-zoom-handle'),
    zoomPreview: token('chart-zoom-preview'),
  };
}

function chartGrid({ zoom, legend, toolbox }: { zoom?: boolean; legend?: boolean; toolbox?: boolean }) {
  return {
    top: legend === false ? 12 : 34,
    right: toolbox ? 38 : 12,
    bottom: zoom ? 44 : 24,
    left: 6,
    containLabel: true,
  };
}

/**
 * Читает токены с узла графика при каждом вызове. После смены оформления
 * повторно соберите настройки и добавьте данные приложения перед setOption.
 */
export function auroraChartChrome(host: HTMLElement, opts?: { zoom?: boolean }): AuroraChartChrome {
  const t = readChartTokens(host);
  const axis = {
    silent: true,
    axisTick: { show: false },
    axisLabel: { fontFamily: t.sans, fontSize: 11, color: t.label },
    axisPointer: {
      show: true,
      type: 'line',
      animation: false,
      lineStyle: { color: t.crosshair, width: 1, type: [3, 3] },
      label: {
        backgroundColor: t.tooltipBackground,
        color: t.tooltipColor,
        fontFamily: t.mono,
        fontSize: 11,
        borderWidth: 0,
        padding: [4, 6],
      },
    },
  };
  return {
    color: t.series,
    backgroundColor: 'transparent',
    textStyle: { fontFamily: t.sans, color: t.foreground },
    animation: false,
    grid: chartGrid(opts ?? {}),
    legend: {
      type: 'scroll',
      top: 0,
      left: 0,
      itemWidth: 14,
      itemHeight: 3,
      itemGap: 16,
      icon: 'roundRect',
      textStyle: { fontFamily: t.sans, fontSize: 12, color: t.label },
      inactiveColor: t.grid,
      pageIconColor: t.label,
      pageTextStyle: { color: t.label },
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: t.tooltipBackground,
      borderWidth: 0,
      padding: [8, 10],
      extraCssText: 'border-radius:' + t.tooltipRadius + ';box-shadow:' + t.tooltipShadow,
      textStyle: { color: t.tooltipColor, fontFamily: t.sans, fontSize: 12 },
      axisPointer: {
        type: 'cross',
        animation: false,
        crossStyle: { color: t.crosshair, type: [3, 3] },
        label: { backgroundColor: t.tooltipBackground, color: t.tooltipColor, borderWidth: 0 },
      },
    },
    xAxis: {
      ...axis,
      type: 'time',
      axisLine: { show: true, lineStyle: { color: t.axis, width: 1 } },
      splitLine: { show: false },
    },
    yAxis: {
      ...axis,
      type: 'value',
      splitNumber: 5,
      axisLine: { show: false },
      splitLine: { show: true, lineStyle: { color: t.grid, width: 1, type: 'dotted' } },
    },
    dataZoom: [
      { type: 'inside', filterMode: 'none' },
      {
        type: 'slider',
        filterMode: 'none',
        bottom: 0,
        height: 26,
        moveHandleSize: 0,
        backgroundColor: t.zoomBackground,
        borderColor: t.border,
        fillerColor: t.zoomFill,
        dataBackground: { lineStyle: { color: t.zoomPreview, width: 1 }, areaStyle: { opacity: 0 } },
        selectedDataBackground: {
          lineStyle: { color: t.zoomHandle, width: 1 },
          areaStyle: { opacity: 0 },
        },
        handleStyle: { color: t.zoomHandle, borderColor: t.zoomHandle },
        moveHandleStyle: { color: t.zoomHandle },
        textStyle: { color: t.label, fontFamily: t.mono, fontSize: 11 },
      },
    ],
    toolbox: {
      orient: 'vertical',
      left: 'right',
      top: 'center',
      itemGap: 6,
      itemSize: 15,
      iconStyle: { borderColor: t.label, borderWidth: 1.4 },
      emphasis: {
        iconStyle: {
          borderColor: t.foreground,
          textPosition: 'left',
          textFill: t.foreground,
          textBackgroundColor: t.tooltipBackground,
          textPadding: [4, 6],
          textBorderRadius: 6,
        },
      },
    },
    lineDefaults: {
      type: 'line',
      showSymbol: false,
      symbolSize: 7,
      lineStyle: { width: t.lineWidth },
      itemStyle: { borderColor: t.marker, borderWidth: 2 },
      connectNulls: false,
      animation: false,
      emphasis: { focus: 'series', lineStyle: { width: t.lineWidth + 1 } },
      markPoint: {
        symbol: 'circle',
        symbolSize: 7,
        label: { fontFamily: t.mono, fontSize: 11, color: t.foreground, position: 'top' },
      },
      markArea: { itemStyle: { opacity: 0.5 }, silent: true, animation: false },
    } satisfies LineSeriesOption,
    barDefaults: {
      type: 'bar',
      barMaxWidth: 22,
      itemStyle: { borderRadius: [t.barRadius, t.barRadius, 0, 0] },
      animation: false,
    } satisfies BarSeriesOption,
  };
}
