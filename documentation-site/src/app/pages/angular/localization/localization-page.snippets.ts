import type { CodeSnippet } from '../../../shared/code-block/code-snippet';

export const localizationSnippets = {
  setup: {
    language: 'typescript',
    code: `import { type ApplicationConfig } from '@angular/core';
import { provideDsLocale } from '@primasoftllc/design-system/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideDsLocale({
      locale: 'ru-RU',
      translations: {
        banner: { close: 'Скрыть сообщение' },
        chipList: { remove: 'Убрать «{{label}}»' },
      },
    }),
  ],
};
`,
  },
  dynamic: {
    language: 'typescript',
    code: `import { type ApplicationConfig, signal } from '@angular/core';
import { type DsTranslationOverrides, provideDsLocale } from '@primasoftllc/design-system/angular';

export const language = signal('ru-RU');
export const translations = signal<DsTranslationOverrides>({});

export const appConfig: ApplicationConfig = {
  providers: [provideDsLocale({ locale: language, translations })],
};

export function switchToEnglish() {
  language.set('en-US');
  translations.set({ banner: { close: 'Dismiss message' } });
}
`,
  },
} satisfies Record<string, CodeSnippet>;
