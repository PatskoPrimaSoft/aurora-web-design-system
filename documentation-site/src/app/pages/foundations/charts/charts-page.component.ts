import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { DsButtonComponent } from '@primasoftllc/design-system/angular';
import { auroraChartChrome, auroraWatchScopes } from '@primasoftllc/design-system/angular/echarts';
import { init, use, type EChartsType } from 'echarts/core';
import { LineChart, type LineSeriesOption } from 'echarts/charts';
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import { chartSeries, speedRows } from '../../../data/reference-samples';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { ExampleBlockComponent } from '../../../shared/example-block/example-block.component';
import { SiteSettingsService } from '../../../site-settings.service';

use([LineChart, GridComponent, LegendComponent, TooltipComponent, SVGRenderer]);

const vehicles = [
  { key: 'maz', name: 'МАЗ 5440', stroke: 'solid' },
  { key: 'volvo', name: 'Volvo FH16', stroke: 'dashed' },
] as const;
type VehicleKey = (typeof vehicles)[number]['key'];
// Замеры уровня топлива через десять минут. В середине часа датчик пропустил передачу.
const fuelLevels = [40, 38, 35, null, 30, 26, 24] as const;

@Component({
  selector: 'aurora-charts-page',
  imports: [RouterLink, ArticleLayoutComponent, ExampleBlockComponent, DsButtonComponent],
  templateUrl: './charts-page.component.html',
  styleUrl: './charts-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartsPageComponent implements AfterViewInit {
  private readonly plot = viewChild.required<ElementRef<HTMLDivElement>>('plot');
  private readonly fuelPlot = viewChild.required<ElementRef<HTMLElement>>('fuelPlot');
  private readonly destroyRef = inject(DestroyRef);
  private speedChart?: EChartsType;
  protected readonly firstFuelLevel = fuelLevels[0];
  protected readonly currentFuelLevel = fuelLevels[fuelLevels.length - 1];
  protected readonly vehicles = vehicles;
  protected readonly visible = signal({ maz: true, volvo: true });
  protected readonly seriesSamples = chartSeries;
  protected readonly speedRows = speedRows;
  protected readonly settings = inject(SiteSettingsService);

  ngAfterViewInit(): void {
    this.speedChart = this.mountChart(this.plot().nativeElement, (chart) => this.drawSpeed(chart));
    this.mountChart(this.fuelPlot().nativeElement, (chart) => this.drawFuel(chart));
  }

  private mountChart(host: HTMLElement, draw: (chart: EChartsType) => void): EChartsType {
    const chart = init(host, undefined, { renderer: 'svg' });
    draw(chart);
    const stopWatching = auroraWatchScopes(host, () => draw(chart));
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(host);
    this.destroyRef.onDestroy(() => {
      stopWatching();
      observer.disconnect();
      chart.dispose();
    });
    return chart;
  }

  protected toggle(key: VehicleKey): void {
    this.visible.update((current) => ({ ...current, [key]: !current[key] }));
    if (this.speedChart) this.drawSpeed(this.speedChart);
  }

  private drawSpeed(chart: EChartsType): void {
    const chrome = auroraChartChrome(chart.getDom());
    const defaults = chrome.lineDefaults as LineSeriesOption;
    chart.setOption({
      animation: chrome.animation,
      color: chrome.color,
      textStyle: chrome.textStyle,
      grid: { ...chrome.grid, top: 28 },
      tooltip: { ...chrome.tooltip, confine: true },
      legend: {
        show: false,
        selected: Object.fromEntries(vehicles.map(({ name, key }) => [name, this.visible()[key]])),
      },
      xAxis: {
        ...chrome.xAxis,
        type: 'category',
        boundaryGap: false,
        data: speedRows.map((row) => row.time),
      },
      yAxis: { ...chrome.yAxis, name: 'км/ч', min: 0, max: 80 },
      series: vehicles.map(({ key, name, stroke }) => ({
        type: 'line',
        name,
        showSymbol: false,
        connectNulls: false,
        lineStyle: { ...defaults.lineStyle, type: stroke },
        data: speedRows.map((row) => row[key] ?? '-'),
      })),
    });
  }

  private drawFuel(chart: EChartsType): void {
    const chrome = auroraChartChrome(chart.getDom());
    const defaults = chrome.lineDefaults as LineSeriesOption;
    chart.setOption({
      animation: false,
      color: chrome.color,
      grid: { left: 5, right: 5, top: 5, bottom: 5 },
      xAxis: {
        type: 'category',
        show: false,
        boundaryGap: false,
        data: fuelLevels.map((_, i) => i * 10),
      },
      yAxis: { type: 'value', show: false, scale: true },
      series: [
        {
          type: 'line',
          silent: true,
          connectNulls: false,
          lineStyle: defaults.lineStyle,
          symbol: 'none',
          symbolSize: defaults.symbolSize,
          showAllSymbol: true,
          data: fuelLevels.map((value, i) =>
            i === fuelLevels.length - 1 ? { value, symbol: 'circle' } : (value ?? '-'),
          ),
        },
      ],
    });
  }
}
