import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

const pickerStyles = `    .picker-example {
      width: min(100%, 288px);
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      justify-items: start;
      gap: var(--ds-gap-md);
    }
    .picker-example ds-datepicker,
    .picker-example ds-form-field {
      width: 100%;
    }`;

const styles = `  styles: \`
    .calendar-example {
      width: min(100%, 288px);
      display: grid;
      gap: var(--ds-gap-sm);
      justify-items: start;
    }
    .month-nav, .months {
      display: flex;
      width: 100%;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--ds-gap-xs);
    }
    .calendar-example strong {
      font: var(--ds-type-body-strong);
    }
    .calendar-example strong::first-letter {
      text-transform: uppercase;
    }
  \`,`;

const monthTitle = `  private readonly monthYear = new Intl.DateTimeFormat('ru-RU', {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  });

  title(date: LocalDate): string {
    return this.monthYear.format(date.toEpochDay() * 86_400_000);
  }`;

export const datepickerSnippets = {
  single: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsButtonComponent } from '@primasoftllc/design-system/ui-kit';
import { DsDatepickerComponent, type DsDatepickerValue } from '@primasoftllc/design-system/ui-kit/datepicker';

@Component({
  selector: 'app-datepicker-single',
  imports: [DsDatepickerComponent, DsButtonComponent],
  template: \`
    <div class="picker-example">
      <ds-datepicker [(selected)]="meeting" />
      <span role="status">Дата встречи: {{ meeting()?.start?.toString() ?? 'не выбрана' }}</span>
      <button dsButton type="button" tone="secondary" [disabled]="!meeting()" (click)="meeting.set(null)">Сбросить</button>
    </div>
  \`,
  styles: \`
${pickerStyles}
  \`,
})
export class SingleExample {
  readonly meeting = signal<DsDatepickerValue | null>(null);
}`,
  },
  double: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { LocalDate } from '@js-joda/core';
import { DsDatepickerComponent, type DsDatepickerValue } from '@primasoftllc/design-system/ui-kit/datepicker';

@Component({
  selector: 'app-datepicker-double',
  imports: [DsDatepickerComponent],
  template: \`
    <div class="picker-example pair">
      <ds-datepicker selectionMode="range" viewMode="double" anchorPosition="right"
        [anchorMonth]="arrivalMonth" [(selected)]="trip" fixedSixWeeks
        (selectionStarted)="draft.set($event)" (selectedChange)="draft.set(null)" />
      <span role="status">
        @let dates = trip();
        @if (draft(); as day) {
          Первая дата {{ day.toString() }}. Выберите вторую дату.
        } @else if (dates) {
          Период поездки: {{ dates.start.toString() }} — {{ dates.end.toString() }}
        }
      </span>
    </div>
  \`,
  styles: \`
${pickerStyles}
    .picker-example.pair { width: min(100%, 600px); }
  \`,
})
export class DoubleExample {
  readonly arrivalMonth = LocalDate.of(2027, 1, 1);
  readonly trip = signal<DsDatepickerValue | null>({
    start: LocalDate.of(2026, 12, 28), end: LocalDate.of(2027, 1, 4),
  });
  readonly draft = signal<LocalDate | null>(null);
}`,
  },
  field: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { LocalDate } from '@js-joda/core';
import { DsFormFieldComponent, DsInputDirective, DsSuffixDirective, DsButtonComponent, DsPanelComponent, DsTriggerDirective } from '@primasoftllc/design-system/ui-kit';
import { DsDatepickerComponent, type DsDatepickerValue } from '@primasoftllc/design-system/ui-kit/datepicker';

@Component({
  selector: 'app-datepicker-field',
  imports: [DsDatepickerComponent, DsFormFieldComponent, DsInputDirective, DsSuffixDirective, DsButtonComponent, DsPanelComponent, DsTriggerDirective],
  template: \`
    <div class="picker-example">
      <ds-form-field label="Дата отправки" collapseEmptyMessages>
        <input dsInput readonly placeholder="Выберите дату" [value]="shipment()?.start?.toString() ?? ''" />
        <button dsSuffix dsButton type="button" tone="ghost" icon="calendar_month"
          aria-label="Открыть календарь" (click)="beginEdit()" [dsTrigger]="panel"></button>
      </ds-form-field>
      <ds-panel #panel (closed)="openingMonth.set(null)">
        <div class="date-panel">
          @if (openingMonth(); as anchor) {
            <ds-datepicker [(selected)]="pending" [anchorMonth]="anchor" />
          }
          <div class="date-actions">
            <button dsButton type="button" tone="ghost" (click)="panel.close()">Отмена</button>
            <button dsButton type="button" [disabled]="!pending()"
              (click)="shipment.set(pending()); panel.close()">Применить</button>
          </div>
        </div>
      </ds-panel>
    </div>
  \`,
  styles: \`
${pickerStyles}
    .date-panel {
      width: 288px;
      max-width: 100%;
    }
    .date-actions {
      display: flex;
      justify-content: flex-end;
      flex-wrap: wrap;
      gap: var(--ds-gap-sm);
      margin-top: var(--ds-gap-md);
    }
  \`,
})
export class FieldExample {
  readonly openingMonth = signal<LocalDate | null>(null);
  readonly shipment = signal<DsDatepickerValue | null>(null);
  readonly pending = signal<DsDatepickerValue | null>(null);

  beginEdit(): void {
    const saved = this.shipment();
    this.pending.set(saved);
    this.openingMonth.set(saved?.start ?? LocalDate.now());
  }
}`,
  },
  limits: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { LocalDate } from '@js-joda/core';
import { DsDatepickerComponent, type DsDatepickerValue } from '@primasoftllc/design-system/ui-kit/datepicker';

@Component({
  selector: 'app-datepicker-limits',
  imports: [DsDatepickerComponent],
  template: \`
    <div class="picker-example">
      <ds-datepicker startView="year" [anchorMonth]="earliest" [minDate]="earliest" [maxDate]="latest"
        [dateFilter]="canBook" [(selected)]="booking" />
      <span role="status">Дата записи: {{ booking()?.start?.toString() ?? 'не выбрана' }}</span>
    </div>
  \`,
  styles: \`
${pickerStyles}
  \`,
})
export class LimitsExample {
  readonly earliest = LocalDate.of(2026, 9, 15);
  readonly latest = LocalDate.of(2028, 4, 30);
  readonly canBook = (day: LocalDate) => day.monthValue() !== 1 && day.dayOfWeek().value() <= 5;
  readonly booking = signal<DsDatepickerValue | null>(null);
}`,
  },
  fixedStart: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { LocalDate } from '@js-joda/core';
import { DsDatepickerComponent, type DsDatepickerValue } from '@primasoftllc/design-system/ui-kit/datepicker';

@Component({
  selector: 'app-datepicker-fixedstart',
  imports: [DsDatepickerComponent],
  template: \`
    <div class="picker-example">
      <ds-datepicker selectionMode="range" [fixedStartDate]="pickup" [anchorMonth]="pickup"
        [maxDate]="returnBy" [(selected)]="rental" />
      <span role="status">Возврат: {{ rental()?.end?.toString() ?? 'выберите дату' }}</span>
    </div>
  \`,
  styles: \`
${pickerStyles}
  \`,
})
export class FixedStartExample {
  readonly pickup = LocalDate.of(2026, 6, 10);
  readonly returnBy = this.pickup.withDayOfMonth(30);
  readonly rental = signal<DsDatepickerValue | null>(null);
}`,
  },
  annual: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsDatepickerComponent, type DsDatepickerValue } from '@primasoftllc/design-system/ui-kit/datepicker';

@Component({
  selector: 'app-datepicker-annual',
  imports: [DsDatepickerComponent],
  template: \`
    <div class="picker-example">
      <ds-datepicker dateMode="annual" startView="month" [(selected)]="reminder" />
      <span role="status">
        @if (reminder(); as date) {
          Ежегодно: {{ date.start.dayOfMonth() }}.{{ date.start.monthValue().toString().padStart(2, '0') }}
        } @else {
          Напоминание не задано
        }
      </span>
    </div>
  \`,
  styles: \`
${pickerStyles}
  \`,
})
export class AnnualExample {
  readonly reminder = signal<DsDatepickerValue | null>(null);
}`,
  },
  schedule: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { LocalDate } from '@js-joda/core';
import { DsDatepickerComponent, type DsDatepickerValue } from '@primasoftllc/design-system/ui-kit/datepicker';

@Component({
  selector: 'app-datepicker-schedule',
  imports: [DsDatepickerComponent],
  template: \`
    <div class="picker-example wide">
      <ds-datepicker layout="page" [anchorMonth]="scheduleStart"
        [dayContent]="trips" [monthFooter]="summary" [(selected)]="workday"
        (visibleRangeChange)="visible.set($event)" />
      <ng-template #trips let-day>
        @if (flights(day); as count) {
          <span [attr.aria-label]="count + ' рейса'">+{{ count }}</span>
        }
      </ng-template>
      <ng-template #summary let-month="month">
        Рейсов за месяц: {{ total(month) }}
      </ng-template>
      @if (visible(); as days) {
        <span>На экране: {{ days.start.toString() }} — {{ days.end.toString() }}</span>
      }
      <span role="status">
        @if (workday(); as date) {
          {{ date.start.toString() }} · рейсов: {{ flights(date.start) }}
        } @else {
          Выберите день
        }
      </span>
    </div>
  \`,
  styles: \`
${pickerStyles}
    .picker-example.wide { width: min(100%, 400px); }
  \`,
})
export class ScheduleExample {
  readonly scheduleStart = LocalDate.of(2026, 6, 1);
  readonly visible = signal<DsDatepickerValue | null>(null);
  readonly workday = signal<DsDatepickerValue | null>(null);

  flights(day: LocalDate): number {
    const weekday = day.dayOfWeek().value();
    return weekday === 2 ? 3 : weekday === 4 ? 2 : 0;
  }

  total(month: LocalDate): number {
    let total = 0;
    for (let i = 1; i <= month.lengthOfMonth(); i++) total += this.flights(month.withDayOfMonth(i));
    return total;
  }
}`,
  },
  calendar: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { LocalDate } from '@js-joda/core';
import { DsButtonComponent, DsSwitchComponent } from '@primasoftllc/design-system/ui-kit';
import { DsCalendarComponent } from '@primasoftllc/design-system/ui-kit/datepicker';

@Component({
  selector: 'app-calendar-example',
  imports: [DsCalendarComponent, DsButtonComponent, DsSwitchComponent],
  template: \`
    <div class="calendar-example">
      <div class="month-nav">
        <button dsButton type="button" tone="ghost" icon="chevron_left" aria-label="Предыдущий месяц"
          (click)="month.set(month().minusMonths(1))"></button>
        <strong aria-live="polite">{{ title(month()) }}</strong>
        <button dsButton type="button" tone="ghost" icon="chevron_right" aria-label="Следующий месяц"
          (click)="month.set(month().plusMonths(1))"></button>
      </div>
      <ds-calendar [(month)]="month" [(selected)]="selected" [today]="markToday() ? undefined : null" />
      <span role="status">Выбрано: {{ selected()?.toString() ?? 'нет даты' }}</span>
      <ds-switch label="Отмечать сегодня" [(checked)]="markToday" />
    </div>
  \`,
${styles}
})
export class CalendarExample {
  readonly month = signal(LocalDate.now().withDayOfMonth(1));
  readonly selected = signal<LocalDate | null>(null);
  readonly markToday = signal(true);

${monthTitle}
}`,
  },
  range: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { LocalDate } from '@js-joda/core';
import { DsButtonComponent } from '@primasoftllc/design-system/ui-kit';
import { DsCalendarComponent, type DsDatepickerValue } from '@primasoftllc/design-system/ui-kit/datepicker';

@Component({
  selector: 'app-calendar-example',
  imports: [DsCalendarComponent, DsButtonComponent],
  template: \`
    <div class="calendar-example">
      <div class="month-nav">
        <button dsButton type="button" tone="ghost" icon="chevron_left" aria-label="Предыдущий месяц"
          (click)="periodMonth.set(periodMonth().minusMonths(1))"></button>
        <strong aria-live="polite">{{ title(periodMonth()) }}</strong>
        <button dsButton type="button" tone="ghost" icon="chevron_right" aria-label="Следующий месяц"
          (click)="periodMonth.set(periodMonth().plusMonths(1))"></button>
      </div>
      <ds-calendar [(month)]="periodMonth" [dateFilter]="weekday" [range]="range()"
        (selectedChange)="pick($event)" />
      <span role="status">
        @if (choosingEnd()) {
          Начало: {{ range().start }}. Выберите конец периода.
        } @else {
          {{ range().start }} — {{ range().end }}
        }
      </span>
    </div>
  \`,
${styles}
})
export class CalendarExample {
  readonly periodMonth = signal(LocalDate.of(2026, 6, 1));
  readonly range = signal<DsDatepickerValue>({
    start: LocalDate.of(2026, 6, 10),
    end: LocalDate.of(2026, 6, 16),
  });
  readonly choosingEnd = signal(false);
  readonly weekday = (day: LocalDate) => day.dayOfWeek().value() <= 5;

  pick(day: LocalDate): void {
    const start = this.range().start;
    if (!this.choosingEnd()) {
      this.range.set({ start: day, end: day });
    } else {
      this.range.set(day.isBefore(start) ? { start: day, end: start } : { start, end: day });
    }
    this.choosingEnd.update(value => !value);
  }

${monthTitle}
}`,
  },
  weeks: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { LocalDate } from '@js-joda/core';
import { DsButtonComponent, DsSwitchComponent } from '@primasoftllc/design-system/ui-kit';
import { DsCalendarComponent } from '@primasoftllc/design-system/ui-kit/datepicker';

@Component({
  selector: 'app-calendar-example',
  imports: [DsCalendarComponent, DsButtonComponent, DsSwitchComponent],
  template: \`
    <div class="calendar-example">
      <div class="months">
        @for (date of samples; track date.monthValue()) {
          <button dsButton type="button" size="sm" tone="secondary" (click)="sample.set(date)">
            {{ monthName(date) }}
          </button>
        }
      </div>
      <ds-switch label="Всегда шесть недель" [(checked)]="fixed" />
      <strong aria-live="polite">{{ title(sample()) }}</strong>
      <ds-calendar [(month)]="sample" [(selected)]="tripDate" [fixedSixWeeks]="fixed()"
        [dayContent]="wednesdayTrips" [today]="null" />
      <ng-template #wednesdayTrips let-day>
        @if (day.dayOfWeek().value() === 3) {
          <span role="img" aria-label="Два рейса">+2</span>
        }
      </ng-template>
    </div>
  \`,
${styles}
})
export class CalendarExample {
  readonly samples = [2, 4, 5].map(month => LocalDate.of(2021, month, 1));
  readonly sample = signal(this.samples[0]);
  readonly tripDate = signal<LocalDate | null>(null);
  readonly fixed = signal(false);

  monthName(date: LocalDate): string {
    return this.months.format(date.toEpochDay() * 86_400_000);
  }

  private readonly months = new Intl.DateTimeFormat('ru-RU', { month: 'long', timeZone: 'UTC' });

${monthTitle}
}`,
  },
  usage: {
    language: 'typescript',
    code: `import { Component, signal } from '@angular/core';
import { DsDatepickerComponent, type DsDatepickerValue } from '@primasoftllc/design-system/ui-kit/datepicker';

@Component({
  selector: 'app-datepicker',
  imports: [DsDatepickerComponent],
  template: '<ds-datepicker [(selected)]="selected" />',
})
export class DatepickerExample {
  readonly selected = signal<DsDatepickerValue | null>(null);
}`,
  },
} satisfies Record<string, CodeSnippet>;
