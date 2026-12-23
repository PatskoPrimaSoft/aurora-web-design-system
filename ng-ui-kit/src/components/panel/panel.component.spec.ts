import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { DsPanelComponent } from "./panel.component";
import { DsTriggerDirective } from "./panel-trigger.directive";
import {
  DS_PANEL_GAP_PX,
  DS_PANEL_MARGIN_PX,
  DS_PANEL_MAX_HEIGHT_PX,
} from "./panel-placement";

// Синтетические события не запускают действия браузера: нативное открытие
// через popovertarget имитирует el.click(); событие toggle приходит асинхронно,
// поэтому после клика тест ждёт таск (settle) перед проверками.
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsPanelComponent, DsTriggerDirective],
  template: `
    <button type="button" data-testid="trigger" [dsTrigger]="panel">
      Открыть
    </button>
    <ds-panel
      #panel
      placement="auto"
      [maxHeight]="panelMax()"
      (closed)="closeCount.set(closeCount() + 1)"
    >
      <p data-testid="content">Содержимое панели</p>
    </ds-panel>
    <output data-testid="events">{{ closeCount() }}</output>
  `,
})
class PanelHost {
  readonly panelMax = signal<number | undefined>(undefined);
  readonly closeCount = signal(0);
}

@Component({
  imports: [DsPanelComponent],
  template: `
    <button id="outer-anchor">Открыть</button>
    <ds-panel>
      <button id="inner-anchor">Вложенная панель</button>
      <ds-panel>Внутреннее содержимое</ds-panel>
    </ds-panel>
  `,
})
class NestedHost {}

@Component({
  imports: [DsPanelComponent, DsTriggerDirective],
  template: `
    <button type="button" data-testid="trigger" [dsTrigger]="other() ? second : first">Открыть</button>
    <ds-panel #first>Первая</ds-panel>
    <ds-panel #second [panelId]="id()">Вторая</ds-panel>
  `,
})
class DynamicPanelHost {
  readonly other = signal(false);
  readonly id = signal<string | undefined>(undefined);
}

describe("DsPanelComponent", () => {
  let fixture: ComponentFixture<unknown>;

  function bootHost(): void {
    fixture = TestBed.createComponent(PanelHost);
    fixture.detectChanges();
  }

  async function settle(): Promise<void> {
    // Два кадра: событие toggle нативного popover доезжает задачей до рендера.
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      });
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
  }

  const panel = (): HTMLElement =>
    fixture.nativeElement.querySelector("ds-panel") as HTMLElement;
  const trigger = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector(
      '[data-testid="trigger"]',
    ) as HTMLButtonElement;
  const isOpen = (): boolean => panel().matches(":popover-open");
  const visibility = (): string => getComputedStyle(panel()).visibility;

  it("меняет якорь и popovertarget вместе со ссылкой на панель и её ID", async () => {
    const host = TestBed.createComponent(DynamicPanelHost);
    fixture = host;
    fixture.detectChanges();
    trigger().click();
    await settle();
    expect(isOpen()).toBeTrue();
    host.componentInstance.other.set(true);
    fixture.detectChanges();
    expect(isOpen()).toBeFalse();
    const second = fixture.nativeElement.querySelectorAll("ds-panel")[1];
    const generated = second.id;
    for (const id of ["custom-panel", undefined]) {
      host.componentInstance.id.set(id);
      fixture.detectChanges();
      expect(second.id).toBe(id ?? generated);
      expect(trigger().getAttribute("aria-controls")).toBe(second.id);
      expect(trigger().getAttribute("popovertarget")).toBe(second.id);
    }
    trigger().click();
    await settle();
    expect(second.matches(":popover-open")).toBeTrue();
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    second.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(document.activeElement).toBe(trigger());
  });

  it("панель скрыта, пока не открыта, и связана с триггером через popovertarget", () => {
    bootHost();
    expect(panel().getAttribute("popover")).toBe("auto");
    expect(isOpen()).toBe(false);
    expect(trigger().getAttribute("popovertarget")).toBe(panel().id);
    expect(trigger().getAttribute("aria-controls")).toBe(panel().id);
    expect(visibility()).toBe("hidden");
  });

  it("нативный клик по инвокеру открывает панель, повторный закрывает", async () => {
    bootHost();
    trigger().click();
    await settle();
    expect(isOpen()).toBe(true);
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    // Позиция выставлена: панель видима и ниже якоря.
    expect(panel().hasAttribute("data-positioned")).toBe(true);
    expect(visibility()).toBe("visible");
    const topValue = parseFloat(panel().style.top);
    expect(topValue).not.toBeNaN();
    expect(topValue).toBeGreaterThanOrEqual(
      trigger().getBoundingClientRect().bottom,
    );

    trigger().click();
    await settle();
    expect(isOpen()).toBe(false);
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(visibility()).toBe("hidden");
  });

  it("программное открытие работает без триггера, close закрывает", async () => {
    bootHost();
    const component = fixture.debugElement.query(
      (node) => node.name === "ds-panel",
    )!;
    (component.componentInstance as DsPanelComponent).openAt(trigger());
    expect(isOpen()).toBe(true);
    (component.componentInstance as DsPanelComponent).close();
    await settle();
    expect(isOpen()).toBe(false);
  });

  it("Escape закрывает панель и возвращает фокус на якорь", async () => {
    bootHost();
    trigger().focus();
    trigger().click();
    await settle();
    trigger().dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger());
  });

  it("закрытие поднимает событие closed", async () => {
    bootHost();
    const component = fixture.debugElement.query(
      (node) => node.name === "ds-panel",
    )!;
    const closedSpy = jasmine.createSpy("closed");
    (component.componentInstance as DsPanelComponent).closed.subscribe(
      closedSpy,
    );
    (component.componentInstance as DsPanelComponent).openAt(trigger());
    (component.componentInstance as DsPanelComponent).close();
    await settle();
    expect(closedSpy).toHaveBeenCalled();
  });

  it("параметр maxHeight ограничивает панель", async () => {
    fixture = TestBed.createComponent(PanelHost);
    const host = fixture.componentInstance as PanelHost;
    host.panelMax.set(120);
    fixture.detectChanges();
    trigger().click();
    await settle();
    const spaceBelow =
      window.innerHeight -
      DS_PANEL_MARGIN_PX -
      trigger().getBoundingClientRect().bottom -
      DS_PANEL_GAP_PX;
    expect(panel().style.maxHeight).toBe(
      `${Math.min(120, Math.max(0, spaceBelow))}px`,
    );
  });

  it("без параметра действует дефолтный предел высоты", async () => {
    bootHost();
    trigger().click();
    await settle();
    const spaceBelow =
      window.innerHeight -
      DS_PANEL_MARGIN_PX -
      trigger().getBoundingClientRect().bottom -
      DS_PANEL_GAP_PX;
    expect(panel().style.maxHeight).toBe(
      `${Math.min(DS_PANEL_MAX_HEIGHT_PX, Math.max(0, spaceBelow))}px`,
    );
  });

  it("скролл внутри панели не сбрасывает позицию, внешний скролл ведёт панель за якорем", async () => {
    bootHost();
    trigger().click();
    await settle();
    trigger().style.marginTop = "200px";
    document.dispatchEvent(new Event("scroll"));
    const topAfterOuterScroll = panel().style.top;
    expect(parseFloat(topAfterOuterScroll)).toBeGreaterThan(
      trigger().getBoundingClientRect().top,
    );

    trigger().style.marginTop = "400px";
    panel().dispatchEvent(new Event("scroll", { bubbles: true }));
    expect(panel().style.top).toBe(topAfterOuterScroll);
  });

  it("Escape закрывает только верхнюю вложенную панель", async () => {
    fixture = TestBed.createComponent(NestedHost);
    fixture.detectChanges();
    const panels = fixture.debugElement.queryAll(
      (node) => node.name === "ds-panel",
    );
    const outer = panels[0].componentInstance as DsPanelComponent;
    const inner = panels[1].componentInstance as DsPanelComponent;
    outer.openAt(fixture.nativeElement.querySelector("#outer-anchor"));
    inner.openAt(fixture.nativeElement.querySelector("#inner-anchor"));
    await settle();
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(inner.isOpen()).toBe(false);
    expect(outer.isOpen()).toBe(true);
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(outer.isOpen()).toBe(false);
  });

  it("open-close-open в одном такте сохраняет последнее открытие", async () => {
    bootHost();
    const component = fixture.debugElement.query(
      (node) => node.name === "ds-panel",
    )!.componentInstance as DsPanelComponent;
    component.openAt(trigger());
    component.close();
    component.openAt(trigger());
    await settle();
    expect(component.isOpen()).toBe(true);
    expect(component.open()).toBe(true);
    expect(visibility()).toBe("visible");
  });

  it("сообщает о нативном закрытии перед немедленным повторным открытием", async () => {
    bootHost();
    const component = fixture.debugElement.query(
      (node) => node.name === "ds-panel",
    )!.componentInstance as DsPanelComponent;
    const events: string[] = [];
    component.opened.subscribe(() => events.push("opened"));
    component.closed.subscribe(() => events.push("closed"));
    component.openAt(trigger());
    panel().hidePopover();
    component.openAt(trigger());
    await settle();
    expect(events).toEqual(["opened", "closed", "opened"]);
    expect(component.isOpen()).toBe(true);
  });
});
