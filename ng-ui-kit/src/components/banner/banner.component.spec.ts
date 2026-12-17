import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideDsLocale } from '../../locale/locale.service';
import { DsBannerComponent } from './banner.component';

@Component({
  imports: [DsBannerComponent],
  template: `
    <ds-banner title="Данные отчёта" [message]="message()" closable
      closeLabel="Скрыть сведения" (closeRequested)="requests = requests + 1">
      <a href="#report">Открыть отчёт</a>
    </ds-banner>
  `,
})
class BannerHost {
  readonly message = signal<string | null>('Отчёт готов.');
  requests = 0;
}

describe('DsBannerComponent', () => {
  it('uses the four Aurora tones independently of announcement and closing', () => {
    const fixture = TestBed.createComponent(DsBannerComponent);
    const el: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('message', 'Состояние');
    fixture.detectChanges();
    expect(el.style.backgroundColor).toBe('var(--ds-info-bg)');
    expect(el.querySelector('button, [role], strong')).toBeNull();
    for (const [tone, icon] of Object.entries({ info: 'info', success: 'check_circle', warning: 'warning', danger: 'error' })) {
      fixture.componentRef.setInput('tone', tone);
      fixture.detectChanges();
      expect(el.querySelector('ds-icon[aria-hidden="true"]')?.textContent?.trim()).toBe(icon);
      expect(el.style.backgroundColor).toBe('var(--ds-' + tone + '-bg)');
      expect(el.querySelector('[role]')).toBeNull();
    }
  });

  it('retains the projected content and optional heading when the message is cleared', () => {
    const fixture = TestBed.createComponent(BannerHost);
    fixture.detectChanges();
    const banner: HTMLElement = fixture.nativeElement.querySelector('ds-banner');
    const link = banner.querySelector('a');
    expect(link?.textContent).toBe('Открыть отчёт');
    expect(banner.textContent).toContain('Отчёт готов.');
    expect(banner.getAttribute('title')).toBeNull();
    for (const value of ['   ', null]) {
      fixture.componentInstance.message.set(value);
      fixture.detectChanges();
      expect(banner.querySelector(':scope > ds-icon')).toBeNull();
      expect(banner.querySelector('strong')?.textContent).toBe('Данные отчёта');
      expect(banner.querySelector('a')).toBe(link);
      expect(banner.textContent).not.toContain('Отчёт готов.');
    }
  });

  it('emits a close request and leaves visibility to the parent', () => {
    TestBed.configureTestingModule({
      providers: [provideDsLocale({ translations: { banner: { close: 'Скрыть' } } })],
    });
    const fixture = TestBed.createComponent(BannerHost);
    fixture.detectChanges();
    const close: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(close.type).toBe('button');
    expect(close.getAttribute('aria-label')).toBe('Скрыть сведения');
    close.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.requests).toBe(1);
    expect(fixture.nativeElement.querySelector('button')).toBe(close);
  });

  it('supports closable without a title and keeps the button outside the live region', () => {
    const fixture = TestBed.createComponent(DsBannerComponent);
    const el: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('closable', '');
    fixture.componentRef.setInput('message', 'Доступен новый период.');
    for (const [mode, role] of [['polite', 'status'], ['assertive', 'alert'], ['off', null]]) {
      fixture.componentRef.setInput('announcement', mode);
      fixture.detectChanges();
      const live = el.querySelector('[role]');
      expect(live?.getAttribute('role') ?? null).toBe(role);
      if (live) {
        expect(live.getAttribute('aria-atomic')).toBe('true');
        expect(live.textContent).toContain('Доступен новый период.');
        expect(live.querySelector('button')).toBeNull();
      }
      expect(el.querySelector('strong')).toBeNull();
      expect(el.querySelector('button')?.getAttribute('aria-label')).toBe('Close message');
    }
    fixture.componentRef.setInput('closable', 'false');
    fixture.detectChanges();
    expect(el.querySelector('button')).toBeNull();
  });
});
