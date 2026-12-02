import type { CodeSnippet } from '../code-block/code-snippet';

export function objectSettingsSnippets(page: 'themes' | 'appearance') {
  const theme = page === 'themes' ? 'RED2' : 'DEFAULT';
  const withCounter = page === 'themes';
  const events = withCounter
    ? '\n      <p class="new-events"><span class="counter">3</span> новых события</p>'
    : '';
  const counterStyles = withCounter
    ? `
    .new-events { display: inline-flex; align-items: center; gap: 8px; font: var(--ds-type-ui); color: inherit; }
    .counter { background: var(--ds-accent); color: var(--ds-accent-on); padding: 2px 8px; border-radius: var(--ds-radius-pill); }`
    : '';
  return {
    scope: {
      language: 'html',
      code: `<!-- В imports компонента добавьте DsBadgeComponent из @primasoftllc/design-system/angular. -->
<section data-ds-theme="${theme}" data-ds-appearance="dark" style="background: var(--ds-bg); padding: 24px">
  <ds-badge tone="success">На связи</ds-badge>
</section>`,
    },
    settings: {
      language: 'typescript',
      code: `import { Component, signal } from '@angular/core';
import { DsBadgeComponent, DsButtonComponent, DsCheckboxComponent } from '@primasoftllc/design-system/angular';

@Component({
  selector: 'app-object-settings',
  imports: [DsBadgeComponent, DsButtonComponent, DsCheckboxComponent],
  template: \`
    <section data-ds-theme="${theme}" data-ds-appearance="dark">
      <h3>Настройки объекта</h3>
      <div class="vehicle">
        <span>МАЗ 5440 · Минск — Брест</span>
        <ds-badge tone="success">На связи</ds-badge>
      </div>${events}
      <ds-checkbox label="Показывать трек" [checked]="tracks()" (checkedChange)="changeTracks($event)" />
      <button dsButton type="button" (click)="saved.set(true)">Сохранить изменения</button>
      <p role="status">{{ saved() ? 'Изменения сохранены.' : 'Измените настройку и сохраните.' }}</p>
    </section>
  \`,
  styles: \`
    section { display: grid; justify-items: start; gap: var(--ds-gap-md); padding: var(--ds-pad-md);
      background: var(--ds-surface); color: var(--ds-fg); border: 1px solid var(--ds-border);
      border-radius: var(--ds-radius-lg); }
    h3, p { margin: 0; }
    h3 { font: var(--ds-type-section); }
    p { font: var(--ds-type-caption); color: var(--ds-fg-muted); }
    .vehicle { width: 100%; display: flex; justify-content: space-between; align-items: center;
      flex-wrap: wrap; gap: var(--ds-gap-sm); }${counterStyles}
  \`,
})
export class ObjectSettingsComponent {
  readonly tracks = signal(true);
  readonly saved = signal(false);

  changeTracks(checked: boolean): void {
    this.tracks.set(checked);
    this.saved.set(false);
  }
}`,
    },
  } satisfies Record<string, CodeSnippet>;
}
