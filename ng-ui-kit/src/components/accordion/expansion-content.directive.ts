import { Directive, inject, TemplateRef } from '@angular/core';

/** Шаблон создаётся при первом раскрытии и живёт до удаления панели. */
@Directive({ selector: 'ng-template[dsExpansionContent]' })
export class DsExpansionContentDirective {
  readonly template = inject(TemplateRef<unknown>);
}
