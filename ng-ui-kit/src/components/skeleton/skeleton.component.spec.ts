import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DsSkeletonBlockComponent, DsSkeletonRadius } from './skeleton-block.component';
import { DsSkeletonTextComponent } from './skeleton-text.component';

@Component({
  imports: [DsSkeletonBlockComponent, DsSkeletonTextComponent],
  template: `
    <ds-skeleton-block />
    <ds-skeleton-block [width]="size()" height="56" [radius]="radius()" animated="false" />
    <ds-skeleton-text width="50%" />
    <ds-skeleton-text [rows]="rows()" [animated]="pulse()" />
  `,
  styles: `
    :host {
      display: block;
      width: 500px;
      font: 14px/20px sans-serif;
      --ds-skeleton-bg: rgb(210, 216, 225);
      --ds-ease: linear;
      --ds-radius-xs: 4px;
      --ds-radius-circle: 50%;
      --ds-radius-md: 8px;
    }
  `,
})
class Host {
  readonly size = signal<number | string>(56);
  readonly radius = signal<DsSkeletonRadius>('circle');
  readonly rows = signal(5);
  readonly pulse = signal(true);
}

describe('Skeleton', () => {
  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const [bar, avatar, name, bio] = Array.from(host.children) as HTMLElement[];
    return { fixture, host, bar, avatar, name, bio };
  }

  it('uses the inherited tokens, numeric pixels and CSS lengths', () => {
    const { fixture, bar, avatar, name, bio } = setup();
    expect(bar.offsetWidth).toBe(500);
    expect(bar.offsetHeight).toBe(12);
    expect(getComputedStyle(bar).borderRadius).toBe('4px');
    expect(getComputedStyle(bar).backgroundColor).toBe('rgb(210, 216, 225)');
    expect(getComputedStyle(bio.firstElementChild!, '::after').backgroundColor)
      .toBe(getComputedStyle(bar).backgroundColor);
    expect(avatar.offsetWidth).toBe(56);
    expect(avatar.offsetHeight).toBe(56);
    expect(getComputedStyle(avatar).borderRadius).toBe('50%');
    expect(name.offsetWidth).toBe(250);
    fixture.componentInstance.size.set('calc(100% - 20px)');
    fixture.componentInstance.radius.set('md');
    fixture.detectChanges();
    expect(avatar.offsetWidth).toBe(480);
    expect(getComputedStyle(avatar).borderRadius).toBe('8px');
  });

  it('keeps placeholders decorative and controls their pulse with local styles', () => {
    const { fixture, bar, avatar, name, bio } = setup();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const element of [bar, avatar, name, bio]) {
      expect(element.getAttribute('aria-hidden')).toBe('true');
      expect(element.tabIndex).toBe(-1);
      expect(element.hasAttribute('data-ds-skeleton')).toBeTrue();
      expect(element.getAttribute('data-animated')).toBe(String(element !== avatar));
      expect(getComputedStyle(element).animationDuration).toBe(
        element === avatar || reduced ? '0s' : '1.4s',
      );
    }
    fixture.componentInstance.pulse.set(false);
    fixture.detectChanges();
    expect(bio.getAttribute('data-animated')).toBe('false');
    expect(getComputedStyle(bio).animationName).toBe('none');
  });

  it('wraps with its own width in both directions and follows the parent line height', () => {
    const { host, name, bio } = setup();
    const sizes = [[500, 5], [420, 6], [360, 7], [300, 8], [500, 5]];
    for (const [width, lines] of sizes) {
      host.style.width = width + 'px';
      expect(bio.offsetHeight).toBe(lines * 20);
      expect(name.offsetHeight).toBe(name.offsetWidth <= 220 ? 40 : 20);
    }
    host.style.lineHeight = '26px';
    expect(bio.offsetHeight).toBe(130);
    expect(name.offsetHeight).toBe(26);
    const last = getComputedStyle(bio.lastElementChild!, '::after');
    expect(last.width).toBe('300px');
  });

  it('adds only the applicable lines when a short paragraph wraps', () => {
    const { fixture, host, bio } = setup();
    host.style.width = '220px';
    for (const [rows, lines] of [[1, 2], [2, 3], [3, 5], [4, 6], [5, 8]]) {
      fixture.componentInstance.rows.set(rows);
      fixture.detectChanges();
      expect(bio.offsetHeight).withContext(`rows=${rows}`).toBe(lines * 20);
    }
  });

  it('updates the base row count and falls back to one line for invalid inputs', () => {
    const { fixture, bio } = setup();
    const counts = [[3, 3], [2.8, 2], [0, 1], [-1, 1], [NaN, 1], [Infinity, 1]];
    for (const [input, lines] of counts) {
      fixture.componentInstance.rows.set(input);
      fixture.detectChanges();
      expect(bio.offsetHeight).toBe(lines * 20);
    }
  });
});
