# Проверки Angular

## Unit-тесты библиотеки и нового сайта

Используются стандартные Angular CLI 21, Karma/Jasmine и TestBed. Тесты *.spec.ts
находятся рядом с исходниками и импортируют их напрямую. Предварительная сборка
дизайн-системы, библиотеки и сайта для unit-тестов не требуется.

Из корня репозитория:

```sh
npm run test:angular
npm run test:site-angular
```

Обычные параметры Angular CLI:

```sh
npm run test:angular -- --include="src/components/checkbox/**/*.spec.ts"
npm run test:angular -- --watch
npm run test:angular -- --code-coverage
npm run test:site-angular -- --code-coverage
```

По умолчанию — один прогон в ChromeHeadless. Параметры test-target находятся
в angular.json и tsconfig.spec.json соответствующей папки. Можно использовать
прямой ng test из этой папки. Небольшой tools/test-unit.mjs только выбирает папку
и браузер; он не реализует собственный тестовый раннер или компиляцию.
Учитывается CHROME_BIN, установленный Chrome и существующий Playwright Chromium в CI.

Unit-тесты сайта импортируют исходный `core.ts` через `tsconfig.spec.json`.
Dev-сервер читает отдельную сборку UI-kit в `.tmp/documentation-site-resources/angular/`,
а production-сайт использует публичные экспорты из `dist/angular/`. Тесты `*.spec.ts`
исключены из сборки библиотеки. Для отдельной проверки инициализации темы и её
настроек в `angular-theme.test.js` используется `jsdom`.

`angular-package.test.js` сверяет экспортируемые имена и типы трёх входов
с исходниками. Он также проверяет, что пакет содержит общую локализацию,
а для календаря используется тот же DsIcon, что и в основном входе.

Отчёты покрытия: ng-ui-kit/coverage/ui-kit/ и
documentation-site/coverage/documentation-site/. Они исключены из Git.
Показатели относятся к коду, загруженному unit-тестами; это не 100% покрытия
всей библиотеки или сайта. Обязательный порог не установлен.

## Существующие интеграционные проверки

В `documentation-site/tests/smoke.mjs` собраны проверки страниц, навигации и
компонентов в Chromium. `documentation-site/tests/compat.mjs` отдельно проверяет
Menu и Select в Chromium, Firefox и WebKit. Для обеих команд нужна сборка
`npm run build:pages -- /site-check/`.

После `npm run build` команда `npm run check:angular` устанавливает архив пакета
в два независимых приложения Angular 21.2.27. Оба используют Zone.js и
`provideZoneChangeDetection()`. В Chromium проверяем, что приложения
запустились в Angular-зоне. В `angular-base` проверяем компоненты и выбор дат
без ECharts, в `angular-charts` — графики. При запуске через Playwright отдельная
фикстура устанавливает архив и собирает приложения. Для каждого приложения
команда `npm ci --prefer-offline` загружает из реестра только недостающие зависимости.
Установка самого архива идёт с `--offline`. Время подготовки и сборки каждого
приложения видно в журнале. Логи npm сохраняются в `.tmp/migration/angular/`.
Пример `consumers/angular-base/src/menu-demo.ts`
показывает навигацию Menu от фактического фокуса, одиночный Select с проекцией
вариантов и закрытие Panel с возвратом фокуса к триггеру.

В `consumers/angular-base/src/tree-demo.ts` проверяются публичные импорты Tree, типизированный
шаблон строки, навигация с клавиатуры и связь `expandedKeys` и `nodeClick` с приложением.
На собранном сайте группу `tree` можно запустить отдельно командой
`node documentation-site/tests/smoke.mjs tree`.

Для Form field и dsInput пример `consumers/angular-base/src/form-field-demo.*`
импортирует только публичный вход установленного пакета без алиасов на исходники.
Временные приложения создаются вне репозитория, чтобы Node не подхватывал
его родительские node_modules. Размер поля сравнивается с опубликованным токеном
`--ds-field-h`, а не с размерами кнопки или вручную скопированным числом.
Проверка `assertAngularFormField` находится в существующем tools/check-angular.mjs
и вызывается общим check:angular. Она проверяет нативный ввод, number/null, Reactive
Forms, ngModel, touched, ошибки, disabled/readonly, reset, проекцию, ARIA, maxRows
и стили четырёх режимов. Это интеграционный пример приложения, а не замена unit-spec.
Новых npm-команд, зависимостей или отдельного JS-раннера для Form field нет.

В CI тесты библиотеки выполняются в группе `angular`, тесты сайта — в `catalogue`.
Самостоятельный запуск unit-тестов не означает прохождение полного verify.

Текущие результаты — в [статусе](../../docs/plans/angular-ui-kit-status.md).
