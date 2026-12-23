import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { DsMenuItemDirective } from "./menu-item.directive";
import { DsMenuComponent, DsMenuItem } from "./menu.component";
import { DsMenuTriggerDirective } from "./menu-trigger.directive";

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsMenuComponent, DsMenuTriggerDirective],
  template: `
    <button type="button" data-testid="trigger" [dsMenuTrigger]="menu">
      Период
    </button>
    <ds-menu #menu [items]="items()" (itemActivated)="activated.set($event)">
    </ds-menu>
    <output data-testid="activated">{{ activated() }}</output>
  `,
})
class MenuHost {
  readonly period = signal("week");
  readonly activated = signal("");
  readonly items = computed<DsMenuItem[]>(() => [
    { id: "day", label: "Сегодня", checked: this.period() === "day" },
    { id: "week", label: "За неделю", checked: this.period() === "week" },
    { id: "month", label: "За месяц", checked: this.period() === "month" },
    { id: "custom", label: "Произвольный", disabled: true },
    { id: "settings", label: "Настроить…" },
  ]);
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsMenuComponent, DsMenuItemDirective, DsMenuTriggerDirective],
  template: `
    <button type="button" data-testid="trigger" [dsMenuTrigger]="menu">
      Действия
    </button>
    <ds-menu #menu (itemActivated)="activated.set($event)">
      <button ds-menu-item id="rename">Переименовать</button>
      <button ds-menu-item>Дублировать</button>
      <button ds-menu-item id="delete" disabled>Удалить</button>
    </ds-menu>
    <output data-testid="activated">{{ activated() }}</output>
  `,
})
class ProjectionHost {
  readonly activated = signal("");
}

@Component({
  imports: [DsMenuComponent, DsMenuTriggerDirective, DsMenuItemDirective],
  template: `
    <form (submit)="$event.preventDefault(); submitted = true">
      <button type="button" data-testid="trigger" [dsMenuTrigger]="other() ? second : first">A</button>
      <button type="button" id="another-trigger" [dsMenuTrigger]="first">B</button>
      <ds-menu #first (itemActivated)="action = $event">
        <button ds-menu-item id="first">Первый</button>
        <button ds-menu-item id="dynamic" [disabled]="disabled()">Второй</button>
        <button ds-menu-item id="blocked" aria-disabled="true" (click)="blocked = true">Закрытый</button>
        <button ds-menu-item id="last">Последний</button>
      </ds-menu>
      <ds-menu #second [items]="options" />
    </form>
  `,
})
class DynamicMenuHost {
  readonly options = [{ id: "action", label: "Действие" }] as const;
  readonly other = signal(false);
  readonly disabled = signal(false);
  blocked = false;
  submitted = false;
  action = "";
}

describe("DsMenuComponent", () => {
  let fixture: ComponentFixture<unknown>;

  function bootHost(): void {
    fixture = TestBed.createComponent(MenuHost);
    fixture.detectChanges();
  }

  function settle(): Promise<void> {
    return new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      });
    });
  }

  function key(element: Element, keyName: string): KeyboardEvent {
    const event = new KeyboardEvent("keydown", {
      key: keyName,
      bubbles: true,
      cancelable: true,
    });
    element.dispatchEvent(event);
    return event;
  }

  const panel = (): HTMLElement =>
    fixture.nativeElement.querySelector("ds-panel") as HTMLElement;
  const trigger = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector(
      '[data-testid="trigger"]',
    ) as HTMLButtonElement;
  const items = (): HTMLButtonElement[] =>
    Array.from(
      fixture.nativeElement.querySelectorAll(
        "[data-ds-menu-row], [data-ds-menu-item]",
      ),
    ) as HTMLButtonElement[];
  const isOpen = (): boolean => panel().matches(":popover-open");
  const activeElement = (): Element | null => document.activeElement;
  const activated = (): string =>
    fixture.nativeElement.querySelector('[data-testid="activated"]')
      ?.textContent ?? "";

  it("учитывает изменения disabled, блокирует обработчик aria-disabled и не отправляет форму", () => {
    const host = TestBed.createComponent(DynamicMenuHost);
    fixture = host;
    fixture.detectChanges();
    trigger().click();
    fixture.detectChanges();
    const [first, dynamic, blocked, last] = items();
    host.componentInstance.disabled.set(true);
    fixture.detectChanges();
    key(first, "ArrowDown");
    expect(activeElement()).toBe(last);
    key(last, "в");
    expect(activeElement()).toBe(last);
    blocked.click();
    expect(host.componentInstance.blocked).toBeFalse();
    expect(host.componentInstance.action).toBe("");
    expect(isOpen()).toBeTrue();
    host.componentInstance.disabled.set(false);
    fixture.detectChanges();
    key(last, "ArrowUp");
    expect(activeElement()).toBe(dynamic);
    dynamic.click();
    expect(host.componentInstance.action).toBe("dynamic");
    expect(host.componentInstance.submitted).toBeFalse();
  });

  it("связывает меню с нажавшей кнопкой и отслеживает смену dsMenuTrigger", () => {
    const host = TestBed.createComponent(DynamicMenuHost);
    fixture = host;
    fixture.detectChanges();
    const other = fixture.nativeElement.querySelector("#another-trigger");
    for (const button of [other, trigger()]) {
      button.click();
      fixture.detectChanges();
      expect(button.getAttribute("aria-expanded")).toBe("true");
      expect((button === other ? trigger() : other).getAttribute("aria-expanded")).toBe("false");
      expect(panel().querySelector('[role="menu"]')?.getAttribute("aria-labelledby")).toBe(button.id);
      key(items()[0], "Escape");
      expect(activeElement()).toBe(button);
    }
    host.componentInstance.other.set(true);
    fixture.detectChanges();
    key(trigger(), "ArrowDown");
    fixture.detectChanges();
    expect(isOpen()).toBeFalse();
    expect(activeElement()?.textContent?.trim()).toBe("Действие");
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
  });

  it("панель скрыта, пока меню не открыто, и связана с триггером", () => {
    bootHost();
    expect(panel().getAttribute("popover")).toBe("auto");
    expect(isOpen()).toBe(false);
    expect(trigger().getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(trigger().getAttribute("aria-controls")).toBe(
      panel().querySelector("[data-ds-menu-items]")?.id ?? null,
    );
    expect(trigger().getAttribute("aria-controls")).not.toBe(panel().id);
    const itemsHost = panel().querySelector("[data-ds-menu-items]");
    expect(itemsHost?.getAttribute("aria-labelledby")).toBe(trigger().id);
  });

  it("ArrowDown открывает меню и ставит фокус на первый доступный пункт", () => {
    bootHost();
    key(trigger(), "ArrowDown");
    fixture.detectChanges();
    expect(isOpen()).toBe(true);
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    // Пункты: 0 Сегодня, 1 За неделю, 2 За месяц, 3 Произвольный (disabled), 4 Настроить…
    expect(activeElement()).toBe(items()[0]);
    key(items()[0], "End");
    fixture.detectChanges();
    expect(activeElement()).toBe(items()[4]);
    key(items()[4], "Home");
    fixture.detectChanges();
    expect(activeElement()).toBe(items()[0]);
  });

  it("ArrowDown снова открывает меню до доставки toggle после нативного закрытия", async () => {
    bootHost();
    key(trigger(), "ArrowDown");
    panel().hidePopover();
    trigger().focus();
    key(trigger(), "ArrowDown");
    expect(isOpen()).toBe(true);
    expect(activeElement()).toBe(items()[0]);
    await settle();
    fixture.detectChanges();
    expect(isOpen()).toBe(true);
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
  });

  it("стрелки перемещают фокус по кругу, пропуская недоступный пункт", () => {
    bootHost();
    key(trigger(), "ArrowDown");
    fixture.detectChanges();
    const [today, week, month, custom, settings] = items();
    key(today, "ArrowDown");
    expect(activeElement()).toBe(week);
    key(week, "ArrowDown");
    expect(activeElement()).toBe(month);
    // Произвольный недоступен: движение по кругу возвращает к началу.
    key(month, "ArrowDown");
    expect(activeElement()).toBe(settings);
    key(settings, "ArrowDown");
    expect(activeElement()).toBe(today);
    key(today, "ArrowUp");
    expect(activeElement()).toBe(settings);
    expect(custom?.hasAttribute("disabled")).toBe(true);
  });

  it("продолжает навигацию с программно сфокусированного пункта массива", () => {
    bootHost();
    key(trigger(), "ArrowDown");
    fixture.detectChanges();
    const [, week, month] = items();
    week.focus();
    expect(activeElement()).toBe(week);
    key(week, "ArrowDown");
    expect(activeElement()).toBe(month);
  });

  it("учитывает фокус пункта проекции без заданного id", () => {
    fixture = TestBed.createComponent(ProjectionHost);
    fixture.detectChanges();
    key(trigger(), "ArrowDown");
    fixture.detectChanges();
    const [rename, duplicate] = items();
    duplicate.focus();
    expect(activeElement()).toBe(duplicate);
    key(duplicate, "ArrowDown");
    expect(activeElement()).toBe(rename);
  });

  it("активация пункта: событие с id, закрытие, фокус на триггере", () => {
    bootHost();
    key(trigger(), "ArrowDown");
    fixture.detectChanges();
    items()[0].click();
    fixture.detectChanges();
    expect(activated()).toBe("day");
    expect(isOpen()).toBe(false);
    expect(activeElement()).toBe(trigger());
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
  });

  it("клик по пункту выбирает и закрывает, клик по краям панели оставляет меню открытым", () => {
    bootHost();
    key(trigger(), "ArrowDown");
    fixture.detectChanges();
    items()[1].click();
    expect(isOpen()).toBe(false);
    expect(activeElement()).toBe(trigger());
    key(trigger(), "ArrowDown");
    fixture.detectChanges();
    fixture.detectChanges();
    (panel().querySelector("[data-ds-menu-items]") as HTMLElement).click();
    expect(isOpen()).toBe(true);
    key(trigger(), "Escape");
    fixture.detectChanges();
  });

  it("Escape закрывает меню и возвращает фокус на триггер", () => {
    bootHost();
    key(trigger(), "ArrowDown");
    fixture.detectChanges();
    key(items()[1], "Escape");
    fixture.detectChanges();
    expect(isOpen()).toBe(false);
    expect(activeElement()).toBe(trigger());
    expect(activated()).toBe("");
  });

  it("Tab закрывает меню и возвращает фокус на триггер", () => {
    bootHost();
    key(trigger(), "ArrowDown");
    fixture.detectChanges();
    key(items()[1], "Tab");
    fixture.detectChanges();
    expect(isOpen()).toBe(false);
    expect(activeElement()).toBe(trigger());
  });

  it("ввод первых букв переводит фокус, повтор буквы перебирает совпадения", () => {
    bootHost();
    key(trigger(), "ArrowDown");
    fixture.detectChanges();
    key(items()[0], "з");
    expect(activeElement()).toBe(items()[1]);
    key(items()[1], "з");
    expect(activeElement()).toBe(items()[2]);
  });

  it("новая буква после паузы начинает новый поиск", async () => {
    bootHost();
    key(trigger(), "ArrowDown");
    fixture.detectChanges();
    key(items()[0], "з");
    expect(activeElement()).toBe(items()[1]);
    await new Promise((resolve) => setTimeout(resolve, 520));
    key(items()[1], "н");
    expect(activeElement()).toBe(items()[4]);
  });

  it("обычное действие остаётся menuitem без aria-checked, выбор — menuitemradio", () => {
    bootHost();
    const [today, week, , custom, settings] = items();
    expect(today.getAttribute("role")).toBe("menuitemradio");
    expect(today.getAttribute("aria-checked")).toBe("false");
    expect(week.getAttribute("aria-checked")).toBe("true");
    expect(custom.getAttribute("aria-checked")).toBe(null);
    expect(settings.getAttribute("role")).toBe("menuitem");
    expect(settings.hasAttribute("aria-checked")).toBe(false);
  });

  it("меню без триггера не открывается", () => {
    fixture = TestBed.createComponent(NoTriggerHost);
    fixture.detectChanges();
    const component = fixture.debugElement.query(
      (node) => node.name === "ds-menu",
    )!;
    (component.componentInstance as DsMenuComponent).openAt("first");
    const panelEl = fixture.nativeElement.querySelector(
      "ds-panel",
    ) as HTMLElement;
    expect(panelEl.matches(":popover-open")).toBe(false);
  });

  it("одна активация пункта массива отправляет ровно одно событие", () => {
    bootHost();
    const component = fixture.debugElement.query(
      (node) => node.name === "ds-menu",
    )!.componentInstance as DsMenuComponent;
    const activatedSpy = jasmine.createSpy("activated");
    component.itemActivated.subscribe(activatedSpy);
    trigger().click();
    fixture.detectChanges();
    items()[0].click();
    expect(activatedSpy).toHaveBeenCalledOnceWith("day");
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsMenuComponent, DsMenuItemDirective],
  template: `<ds-menu><button ds-menu-item id="only">Пункт</button></ds-menu>`,
})
class NoTriggerHost {}
