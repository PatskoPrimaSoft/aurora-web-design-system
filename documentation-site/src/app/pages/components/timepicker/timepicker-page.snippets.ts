import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const timepickerSnippets = {
  basic: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsTimepickerComponent, DsButtonComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-timepicker-basic',
  imports: [DsTimepickerComponent, DsButtonComponent],
  template: \`
    <div class="stack">
      <div class="row">
        <ds-timepicker aria-label="Время отправления" [(value)]="departure" />
        <button dsButton type="button" tone="secondary" [disabled]="departure() === null" (click)="departure.set(null)">Очистить</button>
      </div>
      <span role="status">{{ departure() === null ? 'Время не выбрано' : departure() + ' с от полуночи' }}</span>
    </div>
  \`,
  styles: \`
    .stack { display: grid; justify-items: start; gap: var(--ds-gap-sm); }
    .row { display: flex; align-items: center; gap: var(--ds-gap-sm); flex-wrap: wrap; }
  \`,
})
export class TimepickerBasicExample {
  readonly departure = signal<number | null>(8 * 3600 + 30 * 60);
}`,
  },
  seconds: {
    language: 'typescript',
    code: `import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DsTimepickerComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-timepicker-seconds',
  imports: [DsTimepickerComponent, FormsModule],
  template: \`
    <div class="stack">
      <ds-timepicker aria-label="Время записи" showSeconds [(ngModel)]="recorded" />
      <span role="status">{{ recorded === null ? 'Время не задано' : recorded + ' с от полуночи' }}</span>
    </div>
  \`,
  styles: \`
    .stack { display: grid; justify-items: start; gap: var(--ds-gap-sm); }
  \`,
})
export class TimepickerSecondsExample {
  recorded: number | null = 0;
}`,
  },
  form: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { DsTimepickerComponent, DsButtonComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-timepicker-form',
  imports: [DsTimepickerComponent, DsButtonComponent, ReactiveFormsModule],
  template: \`
    <form (ngSubmit)="save()" class="stack">
      <span id="arrival-label">Время прибытия *</span>
      <ds-timepicker aria-labelledby="arrival-label" [formControl]="arrival" (valueChange)="saved.set(null)" [attr.aria-describedby]="arrival.invalid && arrival.touched ? 'arrival-error' : null" />
      @if (arrival.invalid && arrival.touched) {
        <span id="arrival-error" class="error" role="alert">Обязательное поле</span>
      }
      <div class="row">
        <button dsButton type="submit">Сохранить</button>
        <button dsButton type="button" tone="secondary" (click)="arrival.reset(); saved.set(null)">Сбросить</button>
      </div>
      @if (saved() !== null) {
        <span role="status">Сохранено {{ saved() }} с от полуночи</span>
      }
    </form>
  \`,
  styles: \`
    .stack { display: grid; justify-items: start; gap: var(--ds-gap-sm); }
    .row { display: flex; align-items: center; gap: var(--ds-gap-sm); flex-wrap: wrap; }
    .error { color: var(--ds-danger-fg); }
  \`,
})
export class TimepickerFormExample {
  readonly arrival = new FormControl<number | null>(null, Validators.required);
  readonly saved = signal<number | null>(null);

  save(): void {
    this.arrival.markAsTouched();
    if (this.arrival.valid) this.saved.set(this.arrival.value);
  }
}`,
  },
  states: {
    language: 'typescript',
    code: `import { Component, computed, signal } from '@angular/core';
import { DsTimepickerComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-timepicker-states',
  imports: [DsTimepickerComponent],
  template: \`
    <div class="stack">
      <div class="row">
        <ds-timepicker aria-label="Время въезда" [(value)]="entry"
          [state]="beforeShift() ? 'warning' : 'default'" aria-describedby="shift-info" />
        <span id="shift-info">Начало смены в 08:00</span>
      </div>
      <div class="row">
        <ds-timepicker aria-label="Время выезда" [(value)]="exit"
          [state]="afterClosing() ? 'error' : 'default'" aria-describedby="exit-info" />
        <span [class.error]="afterClosing()" id="exit-info">Выезд разрешён до 21:00</span>
      </div>
      <div class="row">
        <ds-timepicker aria-label="Подтверждённое время" [value]="12 * 3600" disabled />
        <span>Расписание подтверждено</span>
      </div>
    </div>
  \`,
  styles: \`
    .stack { display: grid; justify-items: start; gap: var(--ds-gap-sm); }
    .row { display: flex; align-items: center; gap: var(--ds-gap-sm); flex-wrap: wrap; }
    .error { color: var(--ds-danger-fg); }
  \`,
})
export class TimepickerStatesExample {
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
}`,
  },
  embedded: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsTimepickerComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-timepicker-embedded',
  imports: [DsTimepickerComponent],
  template: \`
    <div class="stack">
      <div class="hours" role="group" aria-label="Часы работы">
        <ds-timepicker embedded aria-label="Открытие" [(value)]="opening" />
        <span aria-hidden="true">—</span>
        <ds-timepicker embedded aria-label="Закрытие" [(value)]="closing" />
      </div>
    </div>
  \`,
  styles: \`
    .stack { display: grid; justify-items: start; gap: var(--ds-gap-sm); }
    .hours {
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--ds-gap-xs);
      padding: var(--ds-gap-xs) var(--ds-gap-sm);
      border: var(--ds-border-width) solid var(--ds-border-field);
      border-radius: var(--ds-radius-md);
      background: var(--ds-surface);
      color: var(--ds-fg);
    }
  \`,
})
export class TimepickerEmbeddedExample {
  readonly opening = signal<number | null>(9 * 3600);
  readonly closing = signal<number | null>(18 * 3600);
}`,
  },
  range: {
    language: 'typescript',
    code: `import { Component, signal, computed } from '@angular/core';
import { LocalDate, LocalTime } from '@js-joda/core';
import { DsDatepickerComponent, type DsDatepickerValue } from '@primasoftllc/design-system/angular/datepicker';
import { DsTimepickerComponent, DsButtonComponent, DsPanelComponent, DsTriggerDirective } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-timepicker-range',
  imports: [DsTimepickerComponent, DsButtonComponent, DsPanelComponent, DsTriggerDirective, DsDatepickerComponent],
  template: \`
    <div class="stack">
      <button dsButton type="button" tone="secondary" [dsTrigger]="periodPanel" (click)="beginPeriod()">Выбрать период</button>
      <span role="status">{{ result() }}</span>
      <ds-panel #periodPanel [maxHeight]="640" role="dialog" aria-label="Период отчёта" (closed)="anchor.set(null)">
        @if (anchor(); as month) {
          <div class="period">
            <ds-datepicker viewMode="double" selectionMode="range" fixedSixWeeks compactOnSmallScreens
              [anchorMonth]="month" [selected]="dates()" (selectionStarted)="first.set($event)"
              (selectedChange)="$event && dates.set($event); first.set(null)" />
            <div class="bounds">
              <div class="bound">
                <span>С {{ (first() ?? dates().start).toString() }}</span>
                <ds-timepicker aria-label="Время начала" [(value)]="start" />
              </div>
              <div class="bound">
                <span>По {{ first() ? '—' : dates().end.toString() }}</span>
                <ds-timepicker aria-label="Время окончания" [(value)]="end" />
              </div>
            </div>
            @if (problem()) {
              <span class="error" role="status">{{ problem() }}</span>
            }
            <div class="row actions">
              <button dsButton type="button" tone="secondary" (click)="periodPanel.close()">Отмена</button>
              <button dsButton type="button" [disabled]="!!problem()" (click)="applyPeriod(); periodPanel.close()">Применить</button>
            </div>
          </div>
        }
      </ds-panel>
    </div>
  \`,
  styles: \`
    .stack { display: grid; justify-items: start; gap: var(--ds-gap-sm); }
    .row { display: flex; align-items: center; gap: var(--ds-gap-sm); flex-wrap: wrap; }
    .error { color: var(--ds-danger-fg); }
    .period {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--ds-gap-md);
      width: 600px;
      max-width: 100%;
    }
    .bounds, .bound {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--ds-gap-sm);
      justify-content: space-between;
    }
    .bounds {
      border-top: var(--ds-border-width) solid var(--ds-border);
      padding-top: var(--ds-gap-md);
    }
    .bound {
      flex: 1 1 260px;
    }
    .actions {
      justify-content: flex-end;
    }
    @media (max-width: 600px) {
      .period { width: 288px; }
    }
  \`,
})
export class TimepickerRangeExample {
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
}`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsTimepickerComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-timepicker-usage',
  imports: [DsTimepickerComponent],
  template: \`
    <ds-timepicker aria-label="Начало смены" [(value)]="time" />
  \`,
})
export class TimepickerUsageExample {
  readonly time = signal<number | null>(null);
}`,
  },
} satisfies Record<string, CodeSnippet>;
