# Aurora · дизайн-система

Токены, стили, эталонные компоненты и каталог для веб-интерфейсов GPS-мониторинга.
Пакет: `@primasoftllc/design-system` в GitHub Packages. Исходники и документация
редактируются в этом репозитории.

Исходники разделены на [дизайн-систему](design-system/README.md) и
[Angular UI kit](ng-ui-kit/README.md). Их тесты и инструменты находятся рядом
с исходниками. Общая сборка, проверки поставки/CI и выпуск пакета находятся в корне.

`npm run build` готовит npm-пакет в `.tmp/package/`, каталог — в `site/`.
`npm run pack` создаёт tarball с прежними публичными импортами.
Общая упаковка создаёт совместимые копии внутри пакета. Команды нового
Angular-сайта подготавливают CSS и шрифты в `.tmp/documentation-site-resources/`,
сохраняя относительные пути ресурсов. Корневые копии шрифтов не создаются.

## С чего начать

| Задача | Что читать |
|---|---|
| Подключить систему в приложение | [Использование в Angular](design-system/docs/usage.md) — установка, скоупы, графики, линтер, приёмка |
| Сделать экран | [Дизайн-правила](design-system/docs/design.md) и примеры в каталоге компонентов |
| Изменить саму систему | [Разработка](CONTRIBUTING.md) — исходники, команды, проверки и PR |
| Разрабатывать Angular UI kit | [Angular UI kit](ng-ui-kit/README.md) — структура, команды и правила компонентов |
| Посмотреть новый Angular-сайт | [Быстрый запуск](documentation-site/README.md#быстрый-запуск) — установка зависимостей, адреса и обновление примеров |

По мере необходимости: [имена токенов](design-system/docs/tokens.md),
[миграция старого приложения](design-system/docs/migration.md), [версии и релиз](docs/release.md),
[история изменений](CHANGELOG.md). Инструкции агентам — [AGENTS.md](AGENTS.md).

## Запустить каталог

Node 22 из mise. Из корня репозитория:

```bash
mise exec -- npm ci
mise exec -- npm run dev
```

Откройте http://127.0.0.1:5173. Каталог обновляется при правках и показывает
компоненты, их API, состояния и токены. Для раскладки экрана начните с карточек
`Monitoring`, `Admin` и `AppShell`.

## Новый Angular-сайт

Разрабатывается отдельно в [documentation-site](documentation-site/README.md#быстрый-запуск).
Для первого запуска из корня репозитория нужен Node 22:

```sh
mise exec -- npm ci
mise exec -- npm run dev:site-angular
```

Локальный адрес — http://127.0.0.1:4200. Команды сами собирают дизайн-систему
и Angular UI-kit. Примеры используют публичные импорты пакета.
Главная страница показывает дизайн-систему; `/components` — Angular-компоненты.
Изменения сайта, библиотеки и ресурсов дизайн-системы подхватываются в dev-режиме.
Остановка — `Ctrl+C`. Отдельная production-сборка: `mise exec -- npm run build:site-angular`.
Старый сайт и публикация пока не переключены. Новый сайт входит в `npm run verify`
(группа `catalogue`); подробные команды проверки — в его README.

## Что поставляется приложению

CSS, шрифты, токены, конфиг stylelint и Angular-сервис скоупов с директивой;
интеграция ECharts подключается отдельно. React-компоненты поставляются готовыми
и служат эталоном поведения. В этот же пакет входит [Angular UI kit](ng-ui-kit/README.md).
Среди доступных компонентов — [Button](ng-ui-kit/src/components/button/README.md),
[Icon](ng-ui-kit/src/components/icon/README.md),
[FAB](ng-ui-kit/src/components/fab/README.md),
[Checkbox](ng-ui-kit/src/components/checkbox/README.md),
[Radio group](ng-ui-kit/src/components/radio-group/README.md),
[Menu](ng-ui-kit/src/components/menu/README.md),
[Tabs](ng-ui-kit/src/components/tabs/README.md),
[Select](ng-ui-kit/src/components/select/README.md),
[Panel](ng-ui-kit/src/components/panel/README.md),
[Switch](ng-ui-kit/src/components/switch/README.md),
[Spinner](ng-ui-kit/src/components/spinner/README.md),
[Skeleton](ng-ui-kit/src/components/skeleton/README.md) и
[Form field с dsInput](ng-ui-kit/src/components/form-field/README.md).
Доступ к пакету в GitHub Packages и пошаговая настройка — в [руководстве](design-system/docs/usage.md).

Angular-вход собран на 19.2.25 и проверяется в Angular 19.2.25 и 20.3.34;
интеграция графиков — ECharts 6.1+.
Peer range — `^19.2.25 || >=20.3.34`; более новые major требуют отдельной проверки.
Архитектура и критерии готовности — в [правилах UI kit](ng-ui-kit/docs/development.md).
Стили и токены можно использовать без этих зависимостей.

Для React 18.3 и 19.3.1 корневой импорт поставляет скомпилированный ESM и TypeScript-типы:

```tsx
import { DsButton } from '@primasoftllc/design-system';
import '@primasoftllc/design-system/styles.css';

export function SaveButton() {
  return <DsButton tone="primary">Сохранить</DsButton>;
}
```

Транспиляция JSX внутри пакета не требуется. React, React DOM и их типы устанавливает
React-приложение; для потребителя только CSS они остаются необязательными.
Проверенные версии: React / React DOM 18.3.1 и 19.3.1, типы 18.3.31 / 18.3.7
и 19.3.0 / 19.3.0 соответственно. React 19 проверяется установкой tarball,
строгой компиляцией типов, SSR/hydration и интерактивными контролами в Chromium;
Next.js 15.5.28 — production-сборкой и работающим клиентским маршрутом.
Дополнительно development React проверяет `DsButton`, `DsIconButton` и `DsFab`
в светлой и тёмной теме: цвета и слои наведения/нажатия, клавиатуру,
disabled/loading, refs, события и приоритет пользовательских `style.background` /
`backgroundColor` без ошибок консоли. Эта проверка входит в
`npm run check:react19` и `npm run verify`; четыре режима SSR/hydration сохраняются.
Та же development-проверка отдельно монтирует checkbox/radio, `DsChip`, `DsTable`,
`DsListRow` и `DsTreeRow` и проверяет семантические фоны и слои при наведении,
выборе, нажатии и сбросе состояния без конфликтов CSS-свойств.
В Next.js импортируйте компоненты внутри границы `'use client'`.
Браузерные цели и проверки описаны в [правилах разработки](CONTRIBUTING.md#browser-support).
