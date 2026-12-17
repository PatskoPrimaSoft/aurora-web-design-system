import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideDsLocale } from '../../locale/locale.service';
import { DsChipListComponent, type DsChipListItem } from './chip-list.component';

@Component({
  imports: [DsChipListComponent],
  template: '<ds-chip-list [(items)]="items" [removable]="editable()" />',
})
class ChipListHost {
  readonly original: readonly DsChipListItem[] = Object.freeze([
    { id: 1, label: 'Минск' }, { id: '1', label: 'Минск', removeLabel: '  ' }, { id: 2, label: 'Брест' },
  ]);
  readonly items = signal(this.original);
  readonly editable = signal(false);
}

describe('DsChipListComponent', () => {
  function setup() {
    const fixture = TestBed.createComponent(ChipListHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement.querySelector('ds-chip-list');
    const buttons = () => Array.from(host.querySelectorAll('button'));
    return { fixture, host, buttons, page: fixture.componentInstance };
  }

  it('renders a read-only list and follows external replacements and removability', () => {
    const { fixture, host, buttons, page } = setup();
    expect(host.querySelectorAll('li').length).toBe(3);
    expect(buttons().length).toBe(0);
    page.editable.set(true);
    page.items.set([{ id: 'new', label: 'Витебск', removeLabel: 'Убрать Витебск из маршрута' }]);
    fixture.detectChanges();
    expect(buttons()[0].getAttribute('aria-label')).toBe('Убрать Витебск из маршрута');
    expect(buttons()[0].type).toBe('button');
    host.querySelector('li span')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(page.items().length).toBe(1);
    page.editable.set(false);
    fixture.detectChanges();
    expect(buttons().length).toBe(0);
  });

  it('inserts literal chip text into the translated template unless removeLabel is supplied', () => {
    TestBed.configureTestingModule({
      providers: [provideDsLocale({ translations: { chipList: { remove: '«{{label}}» убрать' } } })],
    });
    const { fixture, buttons, page } = setup();
    page.items.set([{ id: 1, label: '$& {{label}}' }, { id: 2, label: 'Брест', removeLabel: 'Снять Брест' }]);
    page.editable.set(true);
    fixture.detectChanges();
    expect(buttons().map(button => button.getAttribute('aria-label'))).toEqual(['«$& {{label}}» убрать', 'Снять Брест']);
  });

  it('removes just the requested item, preserves the input array and keeps keyboard focus nearby', () => {
    const { fixture, host, buttons, page } = setup();
    page.editable.set(true);
    fixture.detectChanges();
    const [first, second, third] = buttons();
    expect(second.getAttribute('aria-label')).toBe('Remove Минск');
    second.focus();
    second.click();
    fixture.detectChanges();
    expect(page.items().map(item => item.id)).toEqual([1, 2]);
    expect(page.original.length).toBe(3);
    expect(document.activeElement).toBe(third);
    third.click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(first);
    first.click();
    fixture.detectChanges();
    expect(page.items()).toEqual([]);
    expect(host.querySelector('ul')).toBeNull();
    expect(document.activeElement).toBe(host);
  });
});
