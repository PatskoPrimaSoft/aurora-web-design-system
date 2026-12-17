import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DsStep, DsStepContentDirective } from './step-content.directive';
import { DsStepperComponent, DsStepperOrientation } from './stepper.component';

@Component({
  imports: [DsStepperComponent, DsStepContentDirective],
  template: `
    <ds-stepper aria-label="Импорт" [steps]="steps()" [currentStepId]="current()"
      [orientation]="orientation()" [completedLabel]="completedLabel()" (stepSelected)="requests.push($event)">
      @if (withContent()) {
        <ng-template dsStepContent let-step>
          <input [attr.aria-label]="step.label" [attr.data-id]="step.id" />
        </ng-template>
      }
    </ds-stepper>
  `,
})
class Host {
  readonly current = signal(20);
  readonly steps = signal<readonly DsStep<number>[]>([
    { id: 10, label: 'Файл', subtitle: 'Транспорт.csv' },
    { id: 20, label: 'Поля' },
    { id: 30, label: 'Проверка' },
  ]);
  readonly orientation = signal<DsStepperOrientation>('horizontal');
  readonly completedLabel = signal('');
  readonly withContent = signal(false);
  readonly requests: number[] = [];
}

describe('DsStepper', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let element: HTMLElement;
  const buttons = () => Array.from(element.querySelectorAll('button'));
  const field = () => element.querySelector('input');

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    element = fixture.nativeElement.querySelector('ds-stepper');
    fixture.detectChanges();
  });

  it('numbers steps by position and shows only a header without a template', () => {
    expect(element.querySelector('ol')?.getAttribute('aria-label')).toBe('Импорт');
    expect(element.children.length).toBe(1);
    expect(element.querySelector('.content')).toBeNull();
    const [file, fields, check] = buttons();
    expect(file.type).toBe('button');
    expect(file.textContent).toContain('Транспорт.csv');
    expect(file.querySelector('ds-icon')).not.toBeNull();
    expect(file.getAttribute('aria-description')).toBe('Step completed');
    expect(fields.getAttribute('aria-current')).toBe('step');
    expect(fields.textContent).toContain('2');
    expect(check.textContent).toContain('3');
    expect(buttons().map(button => button.disabled)).toEqual([false, false, true]);
  });

  it('uses the explicit description only for completed steps', () => {
    host.completedLabel.set('Готово');
    fixture.detectChanges();
    expect(buttons().map(button => button.getAttribute('aria-description'))).toEqual(['Готово', null, null]);
  });

  it('emits ids for past and current steps and waits for the app to change the current step', () => {
    buttons().forEach(button => button.click());
    fixture.detectChanges();
    expect(host.requests).toEqual([10, 20]);
    expect(buttons()[1].hasAttribute('aria-current')).toBeTrue();
    host.current.set(10);
    fixture.detectChanges();
    expect(host.requests).toEqual([10, 20]);
    expect(buttons().map(button => button.disabled)).toEqual([false, true, true]);
    expect(element.querySelector('ds-icon')).toBeNull();
  });

  it('separates completion from navigation and keeps a number on the current step', () => {
    host.steps.set([
      { id: 10, label: 'Файл', completed: false, selectable: false },
      { id: 20, label: 'Поля', completed: true, selectable: false },
      { id: 30, label: 'Проверка', completed: true },
      { id: 40, label: 'Итог', selectable: true },
    ]);
    fixture.detectChanges();
    expect(buttons().map(button => button.disabled)).toEqual([true, true, true, false]);
    expect(buttons().map(button => !!button.querySelector('ds-icon'))).toEqual([false, false, true, false]);
    expect(buttons()[1].textContent).toContain('2');
    buttons().forEach(button => button.click());
    expect(host.requests).toEqual([40]);
  });

  it('tracks the active id across a reorder, a missing id and an empty list without emitting', () => {
    host.withContent.set(true);
    host.steps.update(steps => [steps[1], steps[0]]);
    fixture.detectChanges();
    expect(buttons()[0].getAttribute('aria-current')).toBe('step');
    expect(buttons()[0].textContent).toContain('1');
    host.current.set(99);
    fixture.detectChanges();
    expect(element.querySelector('[aria-current]')).toBeNull();
    expect(field()).toBeNull();
    expect(buttons().every(button => button.disabled)).toBeTrue();
    host.steps.set([]);
    fixture.detectChanges();
    expect(buttons().length).toBe(0);
    expect(host.requests).toEqual([]);
  });

  for (const orientation of ['horizontal', 'vertical'] as const) {
    it(`renders one ${orientation} template and recreates it only when the step changes`, () => {
      host.orientation.set(orientation);
      host.withContent.set(true);
      fixture.detectChanges();
      const first = field()!;
      expect(element.querySelectorAll('input').length).toBe(1);
      expect(first.dataset['id']).toBe('20');
      if (orientation === 'vertical') {
        expect(first.closest('li')).toBe(buttons()[1].closest('li'));
      } else {
        expect(first.closest('ol')).toBeNull();
        expect(element.lastElementChild?.contains(first)).toBeTrue();
      }
      first.value = 'Временные данные';
      host.steps.update(steps => steps.map(step => ({ ...step, label: step.label + '!' })));
      fixture.detectChanges();
      expect(field()).toBe(first);
      expect(first.getAttribute('aria-label')).toBe('Поля!');
      host.current.set(10);
      fixture.detectChanges();
      expect(field()?.dataset['id']).toBe('10');
      expect(element.contains(first)).toBeFalse();
      host.current.set(20);
      fixture.detectChanges();
      expect(field()?.value).toBe('');
      host.withContent.set(false);
      fixture.detectChanges();
      expect(element.querySelector('.content')).toBeNull();
    });
  }

  it('moves content under the current header when orientation changes', () => {
    host.withContent.set(true);
    fixture.detectChanges();
    host.orientation.set('vertical');
    fixture.detectChanges();
    expect(element.querySelectorAll('input').length).toBe(1);
    expect(field()?.closest('li')).toBe(buttons()[1].closest('li'));
    expect(host.requests).toEqual([]);
  });
});
