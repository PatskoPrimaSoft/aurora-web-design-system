import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const statusSnippets = {
  report: {
    language: 'html',
    code: `<!-- Импорты компонента: DsBadgeComponent и DsBannerComponent из @primasoftllc/design-system/angular. -->
<strong>Отчёт по маршруту Минск — Брест</strong>
<ds-badge tone="success">Готов</ds-badge>
<ds-banner tone="success" title="Отчёт сформирован"
  message="Данные за 12 октября доступны в разделе отчётов." />
`,
  },
  reportStatus: {
    language: 'css',
    code: `.report-status {
  display: inline-flex;
  padding: 4px 10px;
  font: var(--ds-type-caption);
  color: var(--ds-success-fg);
  background: var(--ds-success-bg);
  border: 1px solid var(--ds-success-line);
  border-radius: var(--ds-radius-pill);
}
`,
  },
} satisfies Record<string, CodeSnippet>;
