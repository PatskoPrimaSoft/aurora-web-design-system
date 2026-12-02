import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DsBadgeComponent } from './badge.component';

@Component({
  imports: [DsBadgeComponent],
  template: '<ds-badge><span>Готово</span> 3</ds-badge>',
})
class BadgeHost {}

describe('DsBadgeComponent', () => {
  it('projects markup and has no interaction of its own', () => {
    const fixture = TestBed.createComponent(BadgeHost);
    fixture.detectChanges();
    const badge: HTMLElement = fixture.nativeElement.querySelector('ds-badge');
    expect(badge.querySelector('span')?.textContent).toBe('Готово');
    expect(badge.textContent).toContain('3');
    expect(badge.tabIndex).toBe(-1);
    expect(badge.style.backgroundColor).toBe('var(--ds-neutral-bg)');
    expect(badge.getAttribute('data-ds-size')).toBe('md');
  });

  it('gives opaque custom colours precedence and restores the current tone', () => {
    const fixture = TestBed.createComponent(DsBadgeComponent);
    const badge: HTMLElement = fixture.nativeElement;
    const set = (key: string, value: unknown) => {
      fixture.componentRef.setInput(key, value);
      fixture.detectChanges();
    };
    set('size', 'sm');
    expect(badge.getAttribute('data-ds-size')).toBe('sm');
    set('tone', 'danger');
    set('backgroundColor', ' #AbC ');
    expect(badge.style.backgroundColor).toBe('rgb(170, 187, 204)');
    expect(badge.style.borderColor).toBe('transparent');
    expect(badge.style.color).toBe('black');
    set('backgroundColor', '#27346a');
    set('tone', 'success');
    expect(badge.style.color).toBe('white');
    for (const invalid of ['', '#1234', 'red', null]) {
      set('backgroundColor', invalid);
      expect(badge.style.backgroundColor).toBe('var(--ds-success-bg)');
      expect(badge.style.borderColor).toBe('var(--ds-success-line)');
      expect(badge.style.color).toBe('var(--ds-success-fg)');
    }
  });
});
