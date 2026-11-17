import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DsRadioGroupComponent, type DsRadioOption } from './radio-group.component';

describe('DsRadioGroupComponent', () => {
  let fixture: ComponentFixture<DsRadioGroupComponent>;
  let inputs: HTMLInputElement[];
  const options: DsRadioOption[] = [
    { value: 'all', label: 'Все события' },
    { value: 'important', label: 'Только важные', description: 'Тревоги и потеря связи' },
    { value: 'none', label: 'Не получать', disabled: true },
  ];

  beforeEach(() => {
    fixture = TestBed.createComponent(DsRadioGroupComponent);
    fixture.componentRef.setInput('label', 'Уведомления');
    fixture.componentRef.setInput('options', options);
    fixture.detectChanges();
    inputs = Array.from(fixture.nativeElement.querySelectorAll('input'));
  });

  it('selects exactly one option from a label click and keeps repeated activation silent', () => {
    expect(inputs.map((input) => input.checked)).toEqual([false, false, false]);
    // One shared name groups the native radios for keyboard navigation.
    expect(inputs.every((input) => input.name && input.name === inputs[0].name)).toBeTrue();
    const values: string[] = [];
    const outputs: string[] = [];
    fixture.componentInstance.registerOnChange((value: string) => values.push(value));
    fixture.componentInstance.valueChange.subscribe((value) => outputs.push(value));
    fixture.nativeElement.querySelectorAll('.option')[1].querySelector('.label').click();
    fixture.detectChanges();
    expect(inputs.map((input) => input.checked)).toEqual([false, true, false]);
    expect(values).toEqual(['important']);
    expect(outputs).toEqual(['important']);
    // Re-activating the selected radio does not fire a change event.
    inputs[1].click();
    fixture.detectChanges();
    expect(values).toEqual(['important']);
  });

  it('keeps CVA writes silent, resynchronises native checks and reports user changes and blur', () => {
    const component = fixture.componentInstance;
    const values: string[] = [];
    const touched = jasmine.createSpy('onTouched');
    component.registerOnChange((value: string) => values.push(value));
    component.registerOnTouched(touched);
    const checked = () => inputs.map((input) => input.checked);
    for (const value of ['all', null, 'important', 42, undefined]) {
      component.writeValue(value);
      fixture.detectChanges();
      expect(checked()).toEqual(
        value === 'all' ? [true, false, false] : value === 'important' ? [false, true, false] : [false, false, false],
      );
    }
    expect(values).toEqual([]);
    // Forms own the value once attached: the value input no longer drives selection.
    // The loop above ended with writeValue(undefined), so nothing stays selected.
    fixture.componentRef.setInput('value', 'none');
    fixture.detectChanges();
    expect(checked()).toEqual([false, false, false]);
    // A synchronous reset after native activation must reach the DOM without waiting for bindings.
    inputs[0].click();
    fixture.detectChanges();
    expect(values).toEqual(['all']);
    component.writeValue('important');
    expect(checked()).toEqual([false, true, false]);
    inputs[1].dispatchEvent(new Event('blur'));
    expect(touched).toHaveBeenCalledTimes(1);
  });

  it('combines group, form and per-option disabled', () => {
    expect(inputs[2].disabled).toBeTrue();
    expect(inputs[0].disabled).toBeFalse();
    fixture.componentInstance.setDisabledState(true);
    fixture.detectChanges();
    expect(inputs[0].disabled).toBeTrue();
    fixture.componentRef.setInput('disabled', true);
    fixture.componentInstance.setDisabledState(false);
    fixture.detectChanges();
    expect(inputs[0].disabled).toBeTrue();
    fixture.componentRef.setInput('disabled', false);
    fixture.detectChanges();
    expect(inputs[0].disabled).toBeFalse();
    expect(inputs[2].disabled).toBeTrue();
  });

  it('replaces the hint with the error and wires option descriptions', () => {
    fixture.componentRef.setInput('hint', 'Подсказка');
    fixture.detectChanges();
    const groupId = fixture.nativeElement.querySelector('fieldset').id;
    expect(groupId).toMatch(/^ds-radio-\d+$/);
    const help = fixture.nativeElement.querySelector('.help');
    expect(help.textContent).toBe('Подсказка');
    expect(inputs[0].getAttribute('aria-labelledby')).toBe(`${groupId}-0-label`);
    expect(inputs[1].getAttribute('aria-describedby')!.split(' ').sort())
      .toEqual([`${groupId}-1-description`, `${groupId}-help`].sort());
    expect(inputs[1].getAttribute('aria-invalid')).toBeNull();
    fixture.componentRef.setInput('error', 'Ошибка');
    fixture.detectChanges();
    expect(help.textContent).toBe('Ошибка');
    expect(help.classList.contains('error')).toBeTrue();
    expect(inputs[1].getAttribute('aria-invalid')).toBe('true');
  });
});
