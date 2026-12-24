# Angular UI kit

Исходники, документация, инструменты сборки и проверки Angular UI kit находятся
в этой директории. Библиотека собирается Angular 19.2.25 и проверяется в приложениях
Angular 19.2.25 и 20.3.34.

## Структура

| Путь | Назначение |
| --- | --- |
| `src/` | Компоненты, сервис темы, директива скоупа и интеграция ECharts |
| `src/core.ts`, `src/datepicker.ts`, `src/echarts.ts` | Публичные экспорты |
| `src/echarts/` | Преобразование CSS-токенов в настройки ECharts и наблюдение за сменой оформления |
| `src/components/` | Компоненты, директивы и документация их API |
| `docs/development.md` | Правила разработки Angular-компонентов |
| `tools/` | Сборка библиотеки и проверки установленного пакета |
| `tests/` | Проверки API, темы, документации и браузерного поведения |
| `tests/consumers/` | Независимые приложения-потребители и общие примеры |
| `tsconfig.lib.json` | Конфигурация partial compilation |

## Команды

`npm run dev` запускает существующий сайт дизайн-системы с React-примерами.
Новый Angular-сайт находится в `documentation-site/`: `npm run dev:site-angular`
запускает его на http://127.0.0.1:4200, `npm run build:site-angular` собирает отдельно.
Команды подготавливают стили и Angular-библиотеку; dev-режим отслеживает их исходники.
Сайт использует публичный вход `@primasoftllc/design-system/angular`.
Страницы компонентов содержат примеры, правила применения, API и токены.
Оболочка ds-form-field и директива dsInput представлены вместе на `/components/form-field`;
нативный ввод использует стандартные Angular Forms value accessors без отдельного CVA.
Приложения-потребители на Angular 19 и 20 устанавливают собранный tarball.
В обоих приложениях [пример со списком получателей](tests/consumers/shared/labels-demo.ts)
проверяет обновление счётчика Badge при удалении значения из Chip list.

[Устройство и команды сайта](../documentation-site/README.md).
[Согласованное направление](../docs/plans/angular-ui-kit-vision.md).
Существующие команды старого сайта и публикации сохранены.

Выполняются из корня репозитория:

```sh
mise exec -- npm run build
mise exec -- npm run check:angular
mise exec -- npm run verify
```

Для подготовки кеша перед проверками потребителей:

```sh
mise exec -- npm ci --prefix ng-ui-kit/tests/consumers/angular-19
mise exec -- npm ci --prefix ng-ui-kit/tests/consumers/angular-base
mise exec -- npm ci --prefix ng-ui-kit/tests/consumers/angular-charts
mise exec -- npm ci --prefix ng-ui-kit/tests/consumers/angular-legacy
```

## Подключение и общие ресурсы

Основной вход — `@primasoftllc/design-system/angular`. Графики подключаются
через `@primasoftllc/design-system/angular/echarts`, Datepicker и Calendar — через
`@primasoftllc/design-system/angular/datepicker` вместе с `@js-joda/core@^5.7.0`.
Результат сборки находится в `dist/angular/` в корне репозитория.

`auroraChartChrome(host)` читает CSS-переменные с узла графика. При смене бренда,
оформления или плотности вызовите его снова в обработчике `auroraWatchScopes` и обновите
график через `setOption`. При уничтожении графика вызовите функцию отписки.
Angular-вход работает самостоятельно и не регистрирует глобальную функцию `dsEChartsTheme`.
Отдельный JavaScript-вход `/echarts-theme` сохраняется для совместимости.

Токены, стили, шрифты, npm-зависимости и CI общие для дизайн-системы.
Прежние пути `components/src/templates/angular/` и `templates/angular/`
сохранены для совместимости поставки; новые компоненты создаются здесь.

- [Правила разработки](docs/development.md)
- [Локализация служебных подписей через provideDsLocale](docs/localization.md)
- [Datepicker — выбор даты или периода, вход `/angular/datepicker`](src/components/datepicker/README.md)
- [Calendar — сетка месяца, вход `/angular/datepicker`](src/components/calendar/README.md)
- [Добавление компонентов](docs/adding-components.md)
- [Кнопка DsButtonComponent](src/components/button/README.md)
- [Иконка DsIconComponent](src/components/icon/README.md)
- [FAB DsFabComponent](src/components/fab/README.md)
- [Tooltip DsTooltipDirective](src/components/tooltip/README.md)
- [Checkbox DsCheckboxComponent](src/components/checkbox/README.md)
- [Radio group DsRadioGroupComponent](src/components/radio-group/README.md)
- [Select DsSelectComponent](src/components/select/README.md)
- [Panel DsPanelComponent и DsTriggerDirective](src/components/panel/README.md)
- [Menu DsMenuComponent](src/components/menu/README.md)
- [Accordion и Expansion panel, группировка и отложенное содержимое](src/components/accordion/README.md)
- [Card DsCardComponent, обычные и уменьшенные отступы](src/components/card/README.md)
- [Tabs DsTabsComponent, панели и шаблон подписи](src/components/tabs/README.md)
- [Stepper DsStepperComponent, переходы и содержимое шага](src/components/stepper/README.md)
- [Tree DsTreeComponent, раскрытие и шаблон строки](src/components/tree/README.md)
- [Badge DsBadgeComponent](src/components/badge/README.md)
- [Chip list DsChipListComponent](src/components/chip-list/README.md)
- [Switch DsSwitchComponent](src/components/switch/README.md)
- [Timepicker — ввод и выбор времени суток](src/components/timepicker/README.md)
- [File picker — выбор файлов с кнопки и перетаскиванием](src/components/file-picker/README.md)
- [Form field и dsInput](src/components/form-field/README.md)
- [Spinner DsSpinnerComponent](src/components/spinner/README.md)
- [Skeleton DsSkeletonBlockComponent и DsSkeletonTextComponent](src/components/skeleton/README.md)
- [Banner DsBannerComponent](src/components/banner/README.md)
- [Toast DsToastService](src/components/toast/README.md)
- [Подключение к приложению](../design-system/docs/usage.md)
- [Разработка дизайн-системы](../CONTRIBUTING.md)

Angular-вход использует стандартный `@angular/forms` той же версии, что `@angular/core`.

Текущая готовность и точный объём выполненных проверок находятся в
[статусе миграции](../docs/plans/angular-ui-kit-status.md).
