import { Directive, inject, TemplateRef } from '@angular/core';

export interface DsStep<TId extends string | number = string | number> {
  readonly id: TId;
  readonly label: string;
  readonly subtitle?: string;
  /** По умолчанию завершены предыдущие шаги. Текущий всегда показывает номер. */
  readonly completed?: boolean;
  /** Разрешение на переход независимо от отметки о завершении. */
  readonly selectable?: boolean;
}

export interface DsStepContentContext {
  $implicit: DsStep;
}

/** Один шаблон для текущего шага. При смене id содержимое создаётся заново. */
@Directive({ selector: 'ng-template[dsStepContent]' })
export class DsStepContentDirective {
  readonly template = inject(TemplateRef<DsStepContentContext>);

  static ngTemplateContextGuard(
    _directive: DsStepContentDirective,
    _context: unknown,
  ): _context is DsStepContentContext {
    return true;
  }
}
