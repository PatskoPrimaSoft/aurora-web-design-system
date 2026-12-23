import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  effect,
  input,
  ViewEncapsulation,
} from "@angular/core";
import { DsFieldControl } from "./field-control";
import { DsSelectComponent } from "../select/select.component";
import { DsInputDirective } from "./input.directive";
import {
  DsErrorDirective,
  DsHintDirective,
  DsPrefixDirective,
  DsSuffixDirective,
} from "./field-slots.directive";

let nextFieldId = 0;

/** Layout and accessibility only; the application owns value, validation and error timing. */
@Component({
  selector: "ds-form-field",
  templateUrl: "./form-field.component.html",
  styleUrl: "./form-field.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Projected native controls need shared styling. Every rule is scoped to this field's own selectors.
  encapsulation: ViewEncapsulation.None,
  host: { "data-ds-form-field": "" },
})
export class DsFormFieldComponent {
  readonly label = input<string>();
  readonly collapseEmptyLabel = input(false, { transform: booleanAttribute });
  readonly collapseEmptyMessages = input(false, {
    transform: booleanAttribute,
  });
  protected readonly labelId = "ds-field-label-" + nextFieldId++;
  private readonly inputControls = contentChildren(DsInputDirective, {
    descendants: true,
  });
  private readonly selectControls = contentChildren(DsSelectComponent, {
    descendants: true,
  });
  protected readonly control = computed<DsFieldControl | undefined>(
    () =>
      (this.inputControls()[0] ?? this.selectControls()[0]) as
        | DsFieldControl
        | undefined,
  );
  protected readonly hint = contentChild(DsHintDirective);
  protected readonly errors = contentChildren(DsErrorDirective);
  protected readonly prefix = contentChild(DsPrefixDirective);
  protected readonly suffix = contentChild(DsSuffixDirective);
  protected readonly hasLabel = computed(() => !!this.label()?.trim());
  protected readonly hasError = computed(() => this.errors().length > 0);
  protected readonly hasMessages = computed(
    () => this.hasError() || !!this.hint(),
  );
  protected readonly messageId = "ds-field-message-" + nextFieldId++;

  constructor() {
    effect((onCleanup) => {
      if (this.inputControls().length + this.selectControls().length > 1)
        throw new Error("ds-form-field supports one input control.");
      const control = this.control();
      if (!control) return;
      control.connect(
        this.hasMessages() ? this.messageId : null,
        this.hasError(),
        this.hasLabel() ? this.labelId : null,
      );
      onCleanup(() => control.connect(null, false, null));
    });
  }

  protected focusControl(event: MouseEvent): void {
    if (event.defaultPrevented) return;
    const { target, currentTarget } = event;
    if (!(target instanceof Element) || !(currentTarget instanceof Element)) return;
    // Внешний контейнер страницы или диалога тоже может иметь tabindex.
    const interactive = target.closest("button, a, input, textarea, select, [tabindex]");
    if (interactive && currentTarget.contains(interactive)) return;
    this.control()?.focus();
  }
}
