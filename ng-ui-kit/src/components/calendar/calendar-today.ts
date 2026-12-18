import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, NgZone, signal, type Signal } from '@angular/core';
import { LocalDate } from '@js-joda/core';

/** Автоматическая отметка нужна только при отсутствии явно заданной даты. */
export function calendarToday(override: Signal<LocalDate | null | undefined>): Signal<LocalDate | null> {
  const document = inject(DOCUMENT);
  const zone = inject(NgZone);
  const local = signal(LocalDate.now(), { equal: (a, b) => a.equals(b) });

  effect(onCleanup => {
    const view = document.defaultView;
    if (override() !== undefined || !view) return;
    let timer: number;
    const refresh = () => {
      const now = new Date();
      local.set(LocalDate.of(now.getFullYear(), now.getMonth() + 1, now.getDate()));
      view.clearTimeout(timer);
      // До следующей местной полуночи может быть больше или меньше 24 часов.
      const midnight = new Date(now.getTime());
      midnight.setHours(24, 0, 0, 0);
      timer = view.setTimeout(refresh, midnight.getTime() - now.getTime());
    };
    zone.runOutsideAngular(() => {
      refresh();
      view.addEventListener('focus', refresh);
      document.addEventListener('visibilitychange', refresh);
    });
    onCleanup(() => {
      view.clearTimeout(timer);
      view.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    });
  });
  return computed(() => {
    const value = override();
    return value === undefined ? local() : value;
  });
}
