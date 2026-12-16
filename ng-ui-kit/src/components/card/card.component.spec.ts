import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DsCardComponent } from './card.component';

@Component({
  imports: [DsCardComponent],
  template: `
    <ds-card><h3>Маршрут</h3><p>Минск — Брест</p></ds-card>
    <ds-card tightPadding>Плотная карточка</ds-card>
    <ds-card tightPadding="false">Обычная карточка</ds-card>
    <ds-card [tightPadding]="tight()">
      <input aria-label="Примечание" />
      <button type="button" (click)="tight.set(!tight())">Изменить отступ</button>
    </ds-card>
  `,
  styles: `
    :host {
      --ds-pad-md: 16px;
      --ds-pad-tight: 8px;
    }
  `,
})
class Host {
  readonly tight = signal(false);
}

describe('DsCard', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const cards = Array.from(host.querySelectorAll('ds-card'));
    return { fixture, cards, host };
  }

  it('projects content directly without adding a heading, landmark or tab stop', () => {
    const { cards } = setup();
    expect(Array.from(cards[0].children, child => child.tagName)).toEqual(['H3', 'P']);
    expect(cards[1].children.length).toBe(0);
    expect(cards[1].textContent).toBe('Плотная карточка');
    expect(cards[0].hasAttribute('role')).toBeFalse();
    expect(cards[0].hasAttribute('tabindex')).toBeFalse();
  });

  it('uses the inherited padding tokens and supports boolean attribute syntax', () => {
    const { cards, host } = setup();
    const paddings = () => cards.map(card => getComputedStyle(card).padding);
    expect(paddings()).toEqual(['16px', '8px', '16px', '16px']);
    host.style.setProperty('--ds-pad-md', '12px');
    host.style.setProperty('--ds-pad-tight', '6px');
    expect(paddings()).toEqual(['12px', '6px', '12px', '12px']);
  });

  it('updates padding without recreating projected controls or losing their state', () => {
    const { fixture, cards } = setup();
    const card = cards[3];
    const input = card.querySelector('input')!;
    const button = card.querySelector('button')!;
    input.value = 'Разгрузка';
    button.click();
    fixture.detectChanges();
    expect(getComputedStyle(card).padding).toBe('8px');
    expect(card.querySelector('input')).toBe(input);
    expect(input.value).toBe('Разгрузка');
    button.click();
    fixture.detectChanges();
    expect(getComputedStyle(card).padding).toBe('16px');
  });
});
