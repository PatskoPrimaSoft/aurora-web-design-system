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

@Component({
  selector: 'aurora-charts-page',
  imports: [RouterLink, ArticleLayoutComponent, ExampleBlockComponent, DsButtonComponent],
  templateUrl: './charts-page.component.html',
  styleUrl: './charts-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartsPageComponent implements AfterViewInit {
  private readonly plot = viewChild.required<ElementRef<HTMLDivElement>>('plot');
  private readonly destroyRef = inject(DestroyRef);
  private chart?: EChartsType;
  protected readonly vehicles = vehicles;
  protected readonly visible = signal({ maz: true, volvo: true });
  protected readonly seriesSamples = chartSeries;
  protected readonly speedRows = speedRows;
  protected readonly settings = inject(SiteSettingsService);

  ngAfterViewInit(): void {
    const host = this.plot().nativeElement;
    const chart = init(host, undefined, { renderer: 'svg' });
    this.chart = chart;
    this.draw();
    const stopWatching = auroraWatchScopes(host, () => this.draw());
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(host);
    this.destroyRef.onDestroy(() => {
      stopWatching();
      observer.disconnect();
      chart.dispose();
    });
  }

  protected toggle(key: VehicleKey): void {
    this.visible.update((current) => ({ ...current, [key]: !current[key] }));
    this.draw();
  }

  private draw(): void {
    const chrome = auroraChartChrome(this.plot().nativeElement);
    const defaults = chrome.lineDefaults as LineSeriesOption;
    this.chart?.setOption({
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
}
