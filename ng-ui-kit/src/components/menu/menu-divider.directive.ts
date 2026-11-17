import { Directive } from '@angular/core';

/** Разделитель связанных групп действий внутри панели меню. */
@Directive({
  selector: '[dsMenuDivider]',
  host: {
    'data-ds-menu-divider': '',
    role: 'separator',
  },
})
export class DsMenuDividerDirective {}
