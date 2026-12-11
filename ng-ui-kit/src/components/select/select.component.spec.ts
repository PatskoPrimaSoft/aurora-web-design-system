import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { DsFormFieldComponent } from "../form-field/form-field.component";
import { DsPanelComponent } from "../panel/panel.component";
import { DsSelectComponent } from "./select.component";
import { DsSelectItemDirective } from "./select-item.directive";
import { DsSelectOption } from "./select.types";

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsSelectComponent, DsFormFieldComponent],
  template: `
    <ds-form-field label="Группа объектов">
      <ds-select
        data-testid="select"
        [options]="options"
        [(value)]="selected"
        placeholder="Выберите вариант"
      />
    </ds-form-field>
    <output data-testid="value">{{ selected() }}</output>
  `,
})
class SelectHost {
  readonly options: DsSelectOption<string>[] = [
    { id: "trucks", label: "Грузовики" },
    { id: "cars", label: "Легковые" },
    { id: "bikes", label: "Велосипеды", disabled: true },
  ];
  readonly selected = signal<string | null>("trucks");
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsSelectComponent, DsFormFieldComponent, ReactiveFormsModule],
  template: `
    <ds-form-field label="Формат">
      <ds-select
        data-testid="select"
        [options]="options"
        [formControl]="format"
      />
    </ds-form-field>
  `,
})
class FormsHost {
  readonly options: DsSelectOption<string>[] = [
    { id: "csv", label: "CSV" },
    { id: "xlsx", label: "XLSX" },
  ];
  readonly format = new FormControl<string | null>("csv", {
    validators: Validators.required,
  });
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsSelectComponent, DsSelectItemDirective],
  template: `
    <ds-select
      data-testid="select"
      [(value)]="picked"
      placeholder="Выберите вариант"
    >
      <div dsSelectItem [value]="'a'" label="Первый">
        <b>Первый</b> с разметкой
      </div>
      <div dsSelectItem [value]="'b'" label="Второй" disabled>Второй</div>
    </ds-select>
  `,
})
class ProjectionHost {
  readonly picked = signal<string | null>(null);
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsFormFieldComponent, DsSelectComponent, DsSelectItemDirective],
  template: `
    <ds-form-field label="Объект">
      <ds-select data-testid="select" value="b">
        @for (option of options(); track option.id) {
          <div dsSelectItem [value]="option.id" [label]="option.label">{{ option.label }}</div>
        }
      </ds-select>
    </ds-form-field>
  `,
})
class DynamicProjectionHost {
  readonly options = signal([{ id: "b", label: "Второй" }]);
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsSelectComponent, DsSelectItemDirective],
  template: `
    <ds-select [options]="[{ id: 'x', label: 'X' }]">
      <div dsSelectItem [value]="'y'" label="Y">Y</div>
    </ds-select>
  `,
})
class MixedHost {}

function field(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement.querySelector(
    '[data-testid="select"] .field',
  ) as HTMLElement;
}
function panel(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement.querySelector("ds-panel") as HTMLElement;
}
function rows(fixture: ComponentFixture<unknown>): HTMLElement[] {
  return Array.from(
    fixture.nativeElement.querySelectorAll("[data-ds-select-row]"),
  ) as HTMLElement[];
}
function value(fixture: ComponentFixture<unknown>): string {
  return (
    fixture.nativeElement.querySelector('[data-testid="value"]')?.textContent ??
    ""
  );
}

describe("DsSelectComponent", () => {
  it("показывает начальное значение из @for и обновляет список без клика", async () => {
    const fixture = TestBed.createComponent(DynamicProjectionHost);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(field(fixture).textContent).toContain("Второй");
    const selected = () => fixture.nativeElement.querySelector('[role="option"][aria-selected="true"]');
    expect(selected()?.textContent).toContain("Второй");

    fixture.componentInstance.options.set([
      { id: "a", label: "Первый" },
      { id: "b", label: "Новое название" },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(field(fixture).textContent).toContain("Новое название");
    expect(selected()?.textContent).toContain("Новое название");
  });

  it("закрытый селект показывает подпись выбранного варианта", () => {
    const fixture = TestBed.createComponent(SelectHost);
    fixture.detectChanges();
    expect(field(fixture).textContent).toContain("Грузовики");
    expect(field(fixture).getAttribute("aria-expanded")).toBe("false");
    expect(panel(fixture).matches(":popover-open")).toBe(false);
  });

  it("клик открывает панель, подсветка на выбранном варианте", () => {
    const fixture = TestBed.createComponent(SelectHost);
    fixture.detectChanges();
    field(fixture).click();
    fixture.detectChanges();
    expect(panel(fixture).matches(":popover-open")).toBe(true);
    expect(field(fixture).getAttribute("aria-expanded")).toBe("true");
    const active = fixture.nativeElement.querySelector(
      "[data-ds-select-active]",
    );
    expect(active?.getAttribute("data-ds-select-row")).toBe("0");
    expect(field(fixture).getAttribute("aria-activedescendant")).toBe(
      active?.id,
    );
    expect(active?.getAttribute("aria-selected")).toBe("true");
  });

  it("стрелки двигают подсветку по кругу, пропуская недоступный вариант", () => {
    const fixture = TestBed.createComponent(SelectHost);
    fixture.detectChanges();
    field(fixture).click();
    fixture.detectChanges();
    const press = (key: string): void => {
      field(fixture).dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
      );
    };
    press("ArrowDown");
    fixture.detectChanges();
    let active = fixture.nativeElement.querySelector("[data-ds-select-active]");
    expect(active?.getAttribute("data-ds-select-row")).toBe("1");
    press("ArrowDown");
    fixture.detectChanges();
    // Велосипеды недоступны: круг замыкается на первый вариант.
    active = fixture.nativeElement.querySelector("[data-ds-select-active]");
    expect(active?.getAttribute("data-ds-select-row")).toBe("0");
    press("ArrowUp");
    fixture.detectChanges();
    active = fixture.nativeElement.querySelector("[data-ds-select-active]");
    // Вверх с первого варианта — на «Легковые» (индекс 1); недоступный «Второй» пропущен.
    expect(active?.getAttribute("data-ds-select-row")).toBe("1");
  });

  it("клавиатура прокручивает панель к активному пункту и сохраняет фокус на поле", () => {
    const fixture = TestBed.createComponent(DsSelectComponent<number>);
    fixture.componentRef.setInput(
      "options",
      Array.from({ length: 24 }, (_, id) => ({ id, label: `Вариант ${id}` })),
    );
    fixture.detectChanges();
    const control = fixture.nativeElement.querySelector(
      '[role="combobox"]',
    ) as HTMLElement;
    const layer = panel(fixture);
    layer.style.height = "96px";
    control.focus();
    const press = (key: string) => {
      control.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
      );
      fixture.detectChanges();
    };
    const active = () =>
      rows(fixture).find(
        (row) => row.id === control.getAttribute("aria-activedescendant"),
      )!;

    press("ArrowDown");
    press("End");
    expect(active().textContent).toContain("Вариант 23");
    expect(layer.scrollTop).toBeGreaterThan(0);
    expect(active().getBoundingClientRect().bottom).toBeLessThanOrEqual(
      layer.getBoundingClientRect().bottom,
    );
    expect(document.activeElement).toBe(control);

    press("Home");
    expect(active().textContent).toContain("Вариант 0");
    expect(active().getBoundingClientRect().top).toBeGreaterThanOrEqual(
      layer.getBoundingClientRect().top,
    );
    expect(layer.scrollTop).toBeLessThan(32);
  });

  it("Enter выбирает подсвеченный вариант: значение, закрытие, подпись в поле", () => {
    const fixture = TestBed.createComponent(SelectHost);
    fixture.detectChanges();
    field(fixture).click();
    fixture.detectChanges();
    field(fixture).dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
    );
    fixture.detectChanges();
    field(fixture).dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    fixture.detectChanges();
    expect(value(fixture)).toContain("cars");
    expect(field(fixture).textContent).toContain("Легковые");
    expect(panel(fixture).matches(":popover-open")).toBe(false);
    expect(field(fixture).getAttribute("aria-expanded")).toBe("false");
  });

  it("Escape закрывает панель без изменения значения", () => {
    const fixture = TestBed.createComponent(SelectHost);
    fixture.detectChanges();
    field(fixture).click();
    fixture.detectChanges();
    field(fixture).dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(panel(fixture).matches(":popover-open")).toBe(false);
    expect(value(fixture)).toContain("trucks");
  });

  it("клик по строке выбирает вариант, клик по недоступному — нет", () => {
    const fixture = TestBed.createComponent(SelectHost);
    fixture.detectChanges();
    field(fixture).click();
    fixture.detectChanges();
    rows(fixture)[2].click();
    fixture.detectChanges();
    expect(value(fixture)).toContain("trucks");
    expect(panel(fixture).matches(":popover-open")).toBe(true);
    rows(fixture)[1].click();
    fixture.detectChanges();
    expect(value(fixture)).toContain("cars");
    expect(panel(fixture).matches(":popover-open")).toBe(false);
  });

  it("пустое значение показывает плейсхолдер", () => {
    const fixture = TestBed.createComponent(SelectHost);
    const host = fixture.componentInstance as SelectHost;
    host.selected.set(null);
    fixture.detectChanges();
    expect(field(fixture).textContent).toContain("Выберите вариант");
  });

  it("формы: значение, touched при закрытии, disabled, reset", () => {
    const fixture = TestBed.createComponent(FormsHost);
    fixture.detectChanges();
    const control = (fixture.componentInstance as FormsHost).format;
    expect(field(fixture).textContent).toContain("CSV");

    control.setValue("xlsx");
    fixture.detectChanges();
    expect(field(fixture).textContent).toContain("XLSX");

    expect(control.touched).toBe(false);
    field(fixture).click();
    fixture.detectChanges();
    field(fixture).click();
    fixture.detectChanges();
    expect(control.touched).toBe(true);

    control.disable();
    fixture.detectChanges();
    expect(field(fixture).getAttribute("data-ds-select-disabled")).toBe("");
    expect(field(fixture).getAttribute("tabindex")).toBe("-1");

    control.enable();
    control.reset("csv");
    fixture.detectChanges();
    expect(field(fixture).textContent).toContain("CSV");
    expect(field(fixture).hasAttribute("data-ds-select-disabled")).toBe(false);
  });

  it("подпись поля связана с селектом через aria-labelledby", () => {
    const fixture = TestBed.createComponent(FormsHost);
    fixture.detectChanges();
    const labelledby = field(fixture).getAttribute("aria-labelledby");
    expect(labelledby).toBeTruthy();
    expect(document.getElementById(labelledby as string)).not.toBeNull();
  });

  it("выбор из кастомных строк: значение, подпись в поле, disabled не выбирается", () => {
    const fixture = TestBed.createComponent(ProjectionHost);
    fixture.detectChanges();
    field(fixture).click();
    fixture.detectChanges();
    const items = fixture.nativeElement.querySelectorAll(
      "[data-ds-select-item]",
    );
    expect(items.length).toBe(2);
    const host = fixture.componentInstance as ProjectionHost;
    items[1].click();
    fixture.detectChanges();
    expect(panel(fixture).matches(":popover-open")).toBe(true);
    expect(host.picked()).toBe(null);
    items[0].click();
    fixture.detectChanges();
    expect(host.picked()).toBe("a");
    expect(field(fixture).textContent).toContain("Первый");
    expect(panel(fixture).matches(":popover-open")).toBe(false);
  });

  it("смешивание массива и проекции запрещено", () => {
    const fixture = TestBed.createComponent(MixedHost);
    expect(() => fixture.detectChanges()).toThrowError(/one filling way/);
  });

  it("focus и закрытие возвращают фокус на интерактивное поле", () => {
    const fixture = TestBed.createComponent(FormsHost);
    fixture.detectChanges();
    const component = fixture.debugElement.query(
      (node) => node.name === "ds-select",
    )!.componentInstance as DsSelectComponent<string>;
    component.focus();
    expect(document.activeElement).toBe(field(fixture));
    field(fixture).click();
    fixture.detectChanges();
    rows(fixture)[1].click();
    expect(document.activeElement).toBe(field(fixture));
  });

  it("blur без открытия отмечает форму touched, required берётся из валидатора", () => {
    const fixture = TestBed.createComponent(FormsHost);
    fixture.detectChanges();
    const control = fixture.componentInstance.format;
    expect(field(fixture).getAttribute("aria-required")).toBe("true");
    field(fixture).focus();
    field(fixture).blur();
    expect(control.touched).toBe(true);
    control.clearValidators();
    control.updateValueAndValidity();
    fixture.detectChanges();
    expect(field(fixture).hasAttribute("aria-required")).toBe(false);
  });

  it("отключение открытого селекта закрывает панель и блокирует выбор", () => {
    const fixture = TestBed.createComponent(FormsHost);
    fixture.detectChanges();
    field(fixture).click();
    fixture.detectChanges();
    const control = fixture.componentInstance.format;
    control.disable();
    // Даже до следующего рендера выбор не должен менять отключённый контрол.
    rows(fixture)[1].click();
    expect(control.value).toBe("csv");
    fixture.detectChanges();
    expect(panel(fixture).matches(":popover-open")).toBe(false);
  });

  it("сокращение списка с активной последней строкой не ломает Enter", () => {
    const fixture = TestBed.createComponent(DsSelectComponent<string>);
    fixture.componentRef.setInput("options", [
      { id: "a", label: "A" },
      { id: "b", label: "B" },
    ]);
    fixture.detectChanges();
    const control = fixture.nativeElement.querySelector(
      ".field",
    ) as HTMLElement;
    control.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }),
    );
    fixture.detectChanges();
    fixture.componentRef.setInput("options", []);
    fixture.detectChanges();
    expect(() =>
      control.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
      ),
    ).not.toThrow();
    expect(control.getAttribute("aria-activedescendant")).toBeNull();
  });
});
