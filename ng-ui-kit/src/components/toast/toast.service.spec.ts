import { ApplicationRef, signal } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideDsLocale } from '../../locale/locale.service';
import { DsToastService, provideDsToast, type DsToastConfig } from './toast.service';

describe('DsToastService', () => {
  let container: HTMLElement;

  beforeEach(() => {
    container = document.createElement('section');
    document.body.append(container);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    container.remove();
  });

  function setup(config: DsToastConfig = {}) {
    TestBed.configureTestingModule({
      providers: [provideDsToast({ container: () => container, ...config })],
    });
    return TestBed.inject(DsToastService);
  }

  function messages() {
    return Array.from(container.querySelectorAll('[data-ds-toast-body]'), el => el.textContent?.trim());
  }

  function buttons() {
    return Array.from(container.querySelectorAll<HTMLButtonElement>('[data-ds-toast] button'));
  }

  it('positions the stack and lays out each card without global CSS', () => {
    const service = setup({ position: { vertical: 'top', horizontal: 'right' } });
    service.show('Отчёт готов', { durationMs: 0 });
    const stack = container.querySelector('ds-toast-stack')!;
    const item = container.querySelector('[data-ds-toast-item]')!;
    expect(getComputedStyle(stack).position).toBe('fixed');
    expect(stack.getBoundingClientRect().top).toBe(24);
    expect(item.getBoundingClientRect().right).toBeCloseTo(stack.getBoundingClientRect().right);
    expect(getComputedStyle(stack).pointerEvents).toBe('none');
    expect(getComputedStyle(item).pointerEvents).toBe('auto');
    expect(getComputedStyle(item).maxWidth).toBe('520px');
    expect(getComputedStyle(container.querySelector('ds-toast-card')!).display).toBe('grid');
    expect(getComputedStyle(container.querySelector('[aria-live]')!).clipPath).toBe('inset(50%)');
  });

  it('creates a single empty stack on injection and starts the default timer only on display', fakeAsync(() => {
    const service = setup();
    expect(container.querySelectorAll('[data-ds-toast-stack]').length).toBe(1);
    service.show('Первое');
    tick(2999);
    service.show('Второе');
    expect(messages()).toEqual(['Первое']);
    tick(1);
    expect(messages()).toEqual(['Второе']);
    tick(2999);
    expect(messages()).toEqual(['Второе']);
    tick(1);
    expect(messages()).toEqual([]);
  }));

  it('updates a visible close label without recreating the card or extending its duration', fakeAsync(() => {
    const locale = signal('ru-RU');
    TestBed.configureTestingModule({ providers: [provideDsLocale({ locale })] });
    const service = setup();
    service.show('Test');
    const close = buttons()[0];
    expect(close.getAttribute('aria-label')).toBe('Закрыть уведомление');
    tick(2000);
    locale.set('en');
    TestBed.inject(ApplicationRef).tick();
    expect(buttons()[0]).toBe(close);
    expect(close.getAttribute('aria-label')).toBe('Close notification');
    tick(1000);
    expect(messages()).toEqual([]);
  }));

  it('admits queued entries in order and returns focus only when the closed card had focus', fakeAsync(() => {
    const service = setup({ maxVisible: 2, durationMs: 0 });
    const opener = document.createElement('button');
    container.prepend(opener);
    opener.focus();
    service.show('A');
    service.show('B');
    service.show('C');
    expect(document.activeElement).toBe(opener);
    expect(messages()).toEqual(['A', 'B']);
    expect(container.querySelector('[data-from-queue]')).toBeNull();
    buttons()[0].focus();
    buttons()[0].click();
    expect(messages()).toEqual(['B', 'C']);
    expect(container.querySelector('[data-from-queue] [data-ds-toast-body]')?.textContent?.trim()).toBe('C');
    expect(document.activeElement).toBe(buttons()[0]);
    buttons()[0].click();
    buttons()[0].click();
    expect(document.activeElement).toBe(opener);
  }));

  it('pauses until both hover and focus leave, then resumes the remaining time', fakeAsync(() => {
    const service = setup();
    service.show('Прочитайте', { durationMs: 1000 });
    const card = container.querySelector<HTMLElement>('[data-ds-toast]')!;
    tick(400);
    card.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    buttons()[0].focus();
    card.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    tick(2000);
    expect(messages()).toEqual(['Прочитайте']);
    buttons()[0].blur();
    tick(599);
    expect(messages()).toEqual(['Прочитайте']);
    tick(1);
    expect(messages()).toEqual([]);
  }));

  it('switches position and capacity in FIFO order without mixing presentations', fakeAsync(() => {
    const service = setup({ durationMs: 1000 });
    const stack = container.querySelector('ds-toast-stack')!;
    const batch = { maxVisible: 3, position: { vertical: 'top', horizontal: 'right' } } as const;
    service.show('Первое');
    service.show('Второе');
    for (const text of ['A', 'B', 'C']) service.show(text, batch);
    service.show('Последнее');
    expect(messages()).toEqual(['Первое']);
    tick(1000);
    expect(messages()).toEqual(['Второе']);
    expect(stack.getAttribute('data-position')).toBe('bottom-center');
    tick(1000);
    expect(messages()).toEqual(['A', 'B', 'C']);
    expect(stack.getAttribute('data-position')).toBe('top-right');
    buttons()[1].click();
    expect(messages()).toEqual(['A', 'C']);
    tick(1000);
    expect(messages()).toEqual(['Последнее']);
    expect(stack.getAttribute('data-position')).toBe('bottom-center');
    tick(1000);
    expect(messages()).toEqual([]);
  }));

  it('honours per-message duration, localized close text and the configured stack position', fakeAsync(() => {
    const service = setup({ durationMs: 10, position: { vertical: 'top', horizontal: 'left' }, closeLabel: 'Dismiss' });
    service.show('Внимание', { tone: 'warning', durationMs: 0 });
    service.show('В очереди');
    const stack = container.querySelector('[data-ds-toast-stack]')!;
    expect(stack.getAttribute('data-position')).toBe('top-left');
    expect(stack.querySelector('[aria-live="polite"]')?.textContent).not.toContain('В очереди');
    expect(buttons()[0].getAttribute('aria-label')).toBe('Dismiss');
    tick(1000);
    expect(messages()).toEqual(['Внимание']);
    buttons()[0].click();
    tick(10);
    expect(messages()).toEqual([]);
  }));

  it('cleans up the host and active timers when its injector is destroyed', fakeAsync(() => {
    const service = setup();
    service.show('Первое');
    service.show('Второе');
    TestBed.resetTestingModule();
    expect(container.childElementCount).toBe(0);
    tick(10000);
    expect(container.childElementCount).toBe(0);
  }));

  it('keeps the same card and FIFO queue when a native modal closes', async () => {
    const service = setup({ durationMs: 0 });
    const dialog = document.createElement('dialog');
    const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    container.after(dialog);
    try {
      dialog.showModal();
      service.show('Отчёт отправлен');
      service.show('Следующее');
      const card = dialog.querySelector('[data-ds-toast]');
      expect(card).not.toBeNull();
      expect(dialog.querySelector('ds-toast-stack:popover-open')).not.toBeNull();
      dialog.close();
      await nextFrame();
      expect(container.querySelector('[data-ds-toast]')).toBe(card);
      expect(messages()).toEqual(['Отчёт отправлен']);
      buttons()[0].click();
      expect(messages()).toEqual(['Следующее']);
      dialog.showModal();
      await nextFrame();
      expect(dialog.querySelector('[data-ds-toast-body]')?.textContent?.trim()).toBe('Следующее');
      dialog.remove();
      await nextFrame();
      expect(messages()).toEqual(['Следующее']);
    } finally {
      dialog.remove();
    }
  });

  it('returns to the original action when a second notification arrives while reading the first', () => {
    const service = setup({ durationMs: 0 });
    const origin = document.createElement('button');
    container.prepend(origin);
    origin.focus();
    service.show('Готово');
    buttons()[0].focus();
    service.show('Готово');
    buttons()[0].click();
    expect(messages()).toEqual(['Готово']);
    expect(document.activeElement).toBe(buttons()[0]);
    buttons()[0].click();
    expect(document.activeElement).toBe(origin);
  });
});
