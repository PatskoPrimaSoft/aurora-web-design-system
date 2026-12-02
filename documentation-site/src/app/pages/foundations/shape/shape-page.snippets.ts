import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const shapeSnippets = {
  vehicle: {
    language: 'html',
    code: `<section class="region">
  <h3>МАЗ 5440</h3>
  <ds-form-field label="Водитель" collapseEmptyMessages>
    <input dsInput value="Андрей Иванов" readonly />
  </ds-form-field>
</section>`,
  },
  panel: {
    language: 'css',
    code: `.region {
  background: var(--ds-surface);
  border: 1px solid var(--ds-border);
  border-radius: var(--ds-radius-lg);
}
`,
  },
} satisfies Record<string, CodeSnippet>;
