# Angular UI kit

Исходники, документация, инструменты сборки и проверки Angular UI kit находятся
в этой директории. Библиотека собирается Angular 19.2.25 и проверяется в приложениях
Angular 19.2.25 и 20.3.34.

## Структура

| Путь | Назначение |
| --- | --- |
| `src/` | Компоненты, сервис темы, директива скоупа и интеграция ECharts |
| `src/core.ts`, `src/echarts.ts` | Публичные экспорты |
| `src/components/` | Button, Icon, FAB, Checkbox, Radio group, Select, Menu, Tabs, Switch, Spinner, Form field/dsInput, Panel с триггером и документация их API |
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
Пример иконки включён в Angular 19 и 20 consumers; запуск проверок подтверждает
его работу из tarball. Примеры сайта не входят в библиотеку и не заменяют эти проверки.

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

Пакет и импорты сохраняются: `@primasoftllc/design-system/angular` и
`@primasoftllc/design-system/angular/echarts`. Результат сборки находится
в `dist/angular/` в корне репозитория.

Токены, стили, шрифты, npm-зависимости и CI общие для дизайн-системы.
Прежние пути `components/src/templates/angular/` и `templates/angular/`
сохранены для совместимости поставки; новые компоненты создаются здесь.

- [Правила разработки](docs/development.md)
- [Добавление компонентов](docs/adding-components.md)
- [Кнопка DsButtonComponent](src/components/button/README.md)
- [Иконка DsIconComponent](src/components/icon/README.md)
- [FAB DsFabComponent](src/components/fab/README.md)
- [Checkbox DsCheckboxComponent](src/components/checkbox/README.md)
- [Radio group DsRadioGroupComponent](src/components/radio-group/README.md)
- [Select DsSelectComponent](src/components/select/README.md)
- [Panel DsPanelComponent и DsTriggerDirective](src/components/panel/README.md)
- [Menu DsMenuComponent](src/components/menu/README.md)
- [Tabs DsTabsComponent, панели и шаблон подписи](src/components/tabs/README.md)
- [Switch DsSwitchComponent](src/components/switch/README.md)
- [Form field и dsInput](src/components/form-field/README.md)
- [Spinner DsSpinnerComponent](src/components/spinner/README.md)
- [Подключение к приложению](../design-system/docs/usage.md)
- [Разработка дизайн-системы](../CONTRIBUTING.md)

На новом сайте доступны Icon, Button, FAB, Checkbox, Radio group, Select, Menu, Tabs, Switch, Spinner, Panel и Form field:
`/components/icon`, `/components/button`, `/components/fab`, `/components/checkbox`,
`/components/radio-group`, `/components/select`, `/components/menu`, `/components/panel`, `/components/tabs`, `/components/switch`, `/components/spinner`, `/components/form-field`. Оболочка и dsInput описаны вместе.
Button и FAB используют DsIconComponent и DsSpinnerComponent внутри; Checkbox
поддерживает CVA и отдельные checked/indeterminate. DsInput сохраняет нативные
value accessors Angular Forms; у оболочки Form field собственного CVA нет.
Angular-вход использует стандартный `@angular/forms` той же версии, что `@angular/core`.

Текущая готовность и точный объём выполненных проверок находятся в
[статусе миграции](../docs/plans/angular-ui-kit-status.md). Связка Form field/dsInput
прошла офлайн-установку tarball, production AOT и браузерные сценарии в Angular
19.2.25 и 20.3.34. Полный набор verify запускался; результаты и ограничения повторных проверок описаны в статусе миграции.
