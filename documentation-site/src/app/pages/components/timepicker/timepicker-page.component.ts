import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LocalDate, LocalTime } from '@js-joda/core';
import {
  DsDatepickerComponent,
  type DsDatepickerValue,
} from '@primasoftllc/design-system/angular/datepicker';
import {
  AuroraScopeDirective,
  DsButtonComponent,
  DsCardComponent,
  DsTimepickerComponent,
  DsPanelComponent,
  DsTriggerDirective,
} from '@primasoftllc/design-system/angular';
import { ArticleLayoutComponent } from '../../../shared/article-layout/article-layout.component';
import { CodeBlockComponent } from '../../../shared/code-block/code-block.component';
import { SiteSettingsService } from '../../../site-settings.service';
import { timepickerSnippets } from './timepicker-page.snippets';

@Component({
  selector: 'aurora-timepicker-page',
  imports: [
    RouterLink,
    ArticleLayoutComponent,
    CodeBlockComponent,
    AuroraScopeDirective,
    DsCardComponent,
    DsButtonComponent,
    DsTimepickerComponent,
    DsDatepickerComponent,
    DsPanelComponent,
    DsTriggerDirective,
    FormsModule,
    ReactiveFormsModule,
  ],
  templateUrl: './timepicker-page.component.html',
  styleUrl: './timepicker-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimepickerPageComponent {
  protected readonly settings = inject(SiteSettingsService);
  protected readonly snippets = timepickerSnippets;

  readonly departure = signal<number | null>(8 * 3600 + 30 * 60);

  recorded: number | null = 0;

  readonly arrival = new FormControl<number | null>(null, Validators.required);
  readonly saved = signal<number | null>(null);

  save(): void {
    this.arrival.markAsTouched();
    if (this.arrival.valid) this.saved.set(this.arrival.value);
  }

  readonly entry = signal<number | null>(7 * 3600);
  readonly exit = signal<number | null>(22 * 3600);
  readonly beforeShift = computed(() => {
    const time = this.entry();
    return time !== null && time < 8 * 3600;
  });
  readonly afterClosing = computed(() => {
    const time = this.exit();
    return time !== null && time > 21 * 3600;
  });

  readonly opening = signal<number | null>(9 * 3600);
  readonly closing = signal<number | null>(18 * 3600);

  private readonly today = LocalDate.now();
  readonly anchor = signal<LocalDate | null>(null);
  readonly first = signal<LocalDate | null>(null);
  private readonly confirmed = signal({
    dates: { start: this.today, end: this.today.plusDays(1) },
    start: 8 * 3600,
    end: 18 * 3600,
  });
  readonly dates = signal<DsDatepickerValue>(this.confirmed().dates);
  readonly start = signal<number | null>(this.confirmed().start);
  readonly end = signal<number | null>(this.confirmed().end);

  readonly problem = computed(() => {
    if (this.first()) return 'Выберите вторую дату';
    const start = this.start();
    const end = this.end();
    if (start === null || end === null) return 'Укажите время обеих границ';
    if (this.dates().start.equals(this.dates().end) && start >= end) {
      return 'Время окончания должно быть позже начала';
    }
    return '';
  });

  readonly result = computed(() => {
    const { dates, start, end } = this.confirmed();
    const from = dates.start.toString() + ' ' + LocalTime.ofSecondOfDay(start).toString();
    const to = dates.end.toString() + ' ' + LocalTime.ofSecondOfDay(end).toString();
    return from + ' — ' + to;
  });

  beginPeriod(): void {
    const saved = this.confirmed();
    this.first.set(null);
    this.dates.set(saved.dates);
    this.start.set(saved.start);
    this.end.set(saved.end);
    this.anchor.set(saved.dates.start);
  }

  applyPeriod(): void {
    const start = this.start();
    const end = this.end();
    if (!this.problem() && start !== null && end !== null) {
      this.confirmed.set({ dates: this.dates(), start, end });
    }
  }
}
