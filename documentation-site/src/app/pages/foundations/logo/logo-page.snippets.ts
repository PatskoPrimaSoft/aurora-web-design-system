import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const logoSnippets = {
  header: {
    language: 'html',
    fileName: 'app-header.html',
    code: `<header class="brand-header">
  <span class="plate">
    <img src="assets/AuroraWhite.png" [alt]="compact ? 'Aurora' : ''" />
  </span>
  @if (!compact) {
    <strong>Aurora</strong>
    <ds-badge size="sm">DEV</ds-badge>
  }
</header>`,
  },
  styles: {
    language: 'css',
    fileName: 'app-header.css',
    code: `.brand-header {
  display: flex;
  align-items: center;
  gap: var(--ds-gap-sm);
  padding: var(--ds-pad-sm) var(--ds-pad-md);
  background: var(--ds-surface);
  color: var(--ds-fg-strong);
}
.brand-header strong {
  font: var(--ds-type-section);
}
.plate {
  display: grid;
  place-items: center;
  flex: none;
  width: 34px;
  height: 34px;
  background: var(--ds-brand);
  border-radius: var(--ds-radius-md);
}
.plate img {
  display: block;
  width: 26px;
  height: 26px;
  object-fit: contain;
}`,
  },
} satisfies Record<string, CodeSnippet>;
