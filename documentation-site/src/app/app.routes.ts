import { FormFieldPageComponent } from './pages/components/form-field/form-field-page.component';
import { SpinnerPageComponent } from './pages/components/spinner/spinner-page.component';
import { SkeletonPageComponent } from './pages/components/skeleton/skeleton-page.component';
import { AccordionPageComponent } from './pages/components/accordion/accordion-page.component';
import { BannerPageComponent } from './pages/components/banner/banner-page.component';
import { ToastPageComponent } from './pages/components/toast/toast-page.component';
import { BadgePageComponent } from './pages/components/badge/badge-page.component';
import { TooltipPageComponent } from './pages/components/tooltip/tooltip-page.component';
import { ChipListPageComponent } from './pages/components/chip-list/chip-list-page.component';
import { SwitchPageComponent } from './pages/components/switch/switch-page.component';
import { CardPageComponent } from './pages/components/card/card-page.component';
import { CheckboxPageComponent } from './pages/components/checkbox/checkbox-page.component';
import { RadioGroupPageComponent } from './pages/components/radio-group/radio-group-page.component';
import { MenuPageComponent } from './pages/components/menu/menu-page.component';
import { PanelPageComponent } from './pages/components/panel/panel-page.component';
import { StepperPageComponent } from './pages/components/stepper/stepper-page.component';
import { TabsPageComponent } from './pages/components/tabs/tabs-page.component';
import { SelectPageComponent } from './pages/components/select/select-page.component';
import { FabPageComponent } from './pages/components/fab/fab-page.component';
import { AngularUiKitPageComponent } from './pages/documents/angular-ui-kit/angular-ui-kit-page.component';
import { DesignPageComponent } from './pages/documents/design/design-page.component';
import { TokenNamesPageComponent } from './pages/documents/token-names/token-names-page.component';
import { ReleasePageComponent } from './pages/documents/release/release-page.component';
import { LintPageComponent } from './pages/documents/lint/lint-page.component';
import { Routes } from '@angular/router';
import { AddingComponentsPageComponent } from './pages/angular/adding-components/adding-components-page.component';
import { LocalizationPageComponent } from './pages/angular/localization/localization-page.component';
import { AngularSetupPageComponent } from './pages/angular/setup/angular-setup-page.component';
import { ButtonPageComponent } from './pages/components/button/button-page.component';
import { IconPageComponent } from './pages/components/icon/icon-page.component';
import { ComponentsIndexPageComponent } from './pages/components/index/components-index-page.component';
import { AccessibilityPageComponent } from './pages/foundations/accessibility/accessibility-page.component';
import { AppearancePageComponent } from './pages/foundations/appearance/appearance-page.component';
import { BreakpointsPageComponent } from './pages/foundations/breakpoints/breakpoints-page.component';
import { NeutralColorsPageComponent } from './pages/foundations/colors/colors-page.component';
import { ContentPageComponent } from './pages/foundations/content/content-page.component';
import { DensityPageComponent } from './pages/foundations/density/density-page.component';
import { FocusPageComponent } from './pages/foundations/focus/focus-page.component';
import { HoverPageComponent } from './pages/foundations/hover/hover-page.component';
import { IconographyPageComponent } from './pages/foundations/iconography/iconography-page.component';
import { LayoutPageComponent } from './pages/foundations/layout/layout-page.component';
import { LogoPageComponent } from './pages/foundations/logo/logo-page.component';
import { MotionPageComponent } from './pages/foundations/motion/motion-page.component';
import { OverviewPageComponent } from './pages/foundations/overview/overview-page.component';
import { ShapePageComponent } from './pages/foundations/shape/shape-page.component';
import { SortingPageComponent } from './pages/foundations/sorting/sorting-page.component';
import { SpacingPageComponent } from './pages/foundations/spacing/spacing-page.component';
import { StatusPageComponent } from './pages/foundations/status/status-page.component';
import { ThemeColorsPageComponent } from './pages/foundations/theme-colors/theme-colors-page.component';
import { ThemesPageComponent } from './pages/foundations/themes/themes-page.component';
import { TypographyPageComponent } from './pages/foundations/typography/typography-page.component';
import { BreakpointMigrationPageComponent } from './pages/migration/breakpoints/breakpoint-migration-page.component';
import { TypographyMigrationPageComponent } from './pages/documents/typography-migration/typography-migration-page.component';
import { NotFoundPageComponent } from './pages/not-found/not-found-page.component';
import { TokensPageComponent } from './pages/tokens/tokens-page.component';

export const routes: Routes = [
  {
    path: 'components/form-field',
    component: FormFieldPageComponent,
    title: 'Form field — Aurora',
  },
  { path: 'components/spinner', component: SpinnerPageComponent, title: 'Spinner — Aurora' },
  { path: 'components/skeleton', component: SkeletonPageComponent, title: 'Skeleton — Aurora' },
  { path: 'components/accordion', component: AccordionPageComponent, title: 'Accordion — Aurora' },
  { path: 'components/card', component: CardPageComponent, title: 'Card — Aurora' },
  { path: 'components/banner', component: BannerPageComponent, title: 'Banner — Aurora' },
  { path: 'components/toast', component: ToastPageComponent, title: 'Toast — Aurora' },
  { path: 'components/badge', component: BadgePageComponent, title: 'Badge — Aurora' },
  { path: 'components/tooltip', component: TooltipPageComponent, title: 'Tooltip — Aurora' },
  { path: 'components/chip-list', component: ChipListPageComponent, title: 'Chip list — Aurora' },
  { path: 'components/switch', component: SwitchPageComponent, title: 'Switch — Aurora' },
  { path: 'components/checkbox', component: CheckboxPageComponent, title: 'Checkbox — Aurora' },
  {
    path: 'components/datepicker',
    loadComponent: () =>
      import('./pages/components/datepicker/datepicker-page.component').then(
        (m) => m.DatepickerPageComponent,
      ),
    title: 'Datepicker — Aurora',
  },
  {
    path: 'components/file-picker',
    loadComponent: () =>
      import('./pages/components/file-picker/file-picker-page.component').then(
        (m) => m.FilePickerPageComponent,
      ),
    title: 'File picker — Aurora',
  },
  {
    path: 'components/timepicker',
    loadComponent: () =>
      import('./pages/components/timepicker/timepicker-page.component').then(
        (m) => m.TimepickerPageComponent,
      ),
    title: 'Timepicker — Aurora',
  },
  {
    path: 'components/radio-group',
    component: RadioGroupPageComponent,
    title: 'Radio group — Aurora',
  },
  { path: 'components/menu', component: MenuPageComponent, title: 'Menu — Aurora' },
  { path: 'components/panel', component: PanelPageComponent, title: 'Panel — Aurora' },
  { path: 'components/stepper', component: StepperPageComponent, title: 'Stepper — Aurora' },
  {
    path: 'components/tree',
    loadComponent: () =>
      import('./pages/components/tree/tree-page.component').then((m) => m.TreePageComponent),
    title: 'Tree — Aurora',
  },
  { path: 'components/tabs', component: TabsPageComponent, title: 'Tabs — Aurora' },
  { path: 'components/select', component: SelectPageComponent, title: 'Select — Aurora' },
  { path: 'components/fab', component: FabPageComponent, title: 'FAB — Aurora' },
  {
    path: '',
    pathMatch: 'full',
    component: OverviewPageComponent,
    title: 'Прочитать первым — Aurora',
  },
  {
    path: 'foundations/typography',
    component: TypographyPageComponent,
    title: 'Типографика — Aurora',
  },
  { path: 'components', component: ComponentsIndexPageComponent, title: 'Компоненты — Aurora' },
  {
    path: 'foundations/colors',
    component: NeutralColorsPageComponent,
    title: 'Нейтральные цвета — Aurora',
  },
  { path: 'foundations/shape', component: ShapePageComponent, title: 'Форма и глубина — Aurora' },
  {
    path: 'foundations/spacing',
    component: SpacingPageComponent,
    title: 'Отступы и группировка — Aurora',
  },
  {
    path: 'foundations/breakpoints',
    component: BreakpointsPageComponent,
    title: 'Адаптивность и брейкпоинты — Aurora',
  },
  {
    path: 'foundations/appearance',
    component: AppearancePageComponent,
    title: 'Светлый и тёмный режим — Aurora',
  },
  {
    path: 'foundations/density',
    component: DensityPageComponent,
    title: 'Плотность интерфейса — Aurora',
  },
  {
    path: 'foundations/hover',
    component: HoverPageComponent,
    title: 'Наведение и нажатие — Aurora',
  },
  { path: 'foundations/focus', component: FocusPageComponent, title: 'Фокус — Aurora' },
  {
    path: 'foundations/iconography',
    component: IconographyPageComponent,
    title: 'Иконографика — Aurora',
  },
  { path: 'foundations/status', component: StatusPageComponent, title: 'Цвета статусов — Aurora' },
  {
    path: 'foundations/motion',
    component: MotionPageComponent,
    title: 'Анимация и переходы — Aurora',
  },
  {
    path: 'foundations/accessibility',
    component: AccessibilityPageComponent,
    title: 'Доступность — Aurora',
  },
  {
    path: 'foundations/content',
    component: ContentPageComponent,
    title: 'Тексты интерфейса — Aurora',
  },
  {
    path: 'foundations/layout',
    component: LayoutPageComponent,
    title: 'Сетка и компоновка — Aurora',
  },
  {
    path: 'foundations/sorting',
    component: SortingPageComponent,
    title: 'Сортировка вне таблицы — Aurora',
  },
  { path: 'foundations/themes', component: ThemesPageComponent, title: 'Цветовые темы — Aurora' },
  {
    path: 'foundations/theme-colors',
    component: ThemeColorsPageComponent,
    title: 'Подбор цветов темы — Aurora',
  },
  {
    path: 'foundations/charts',
    loadComponent: () =>
      import('./pages/foundations/charts/charts-page.component').then(
        (page) => page.ChartsPageComponent,
      ),
    title: 'Цвета и оформление графиков — Aurora',
  },
  { path: 'foundations/logo', component: LogoPageComponent, title: 'Логотип бренда — Aurora' },
  { path: 'tokens', component: TokensPageComponent, title: 'Дизайн-токены — Aurora' },
  { path: 'components/icon', component: IconPageComponent, title: 'Icon — Aurora' },
  { path: 'components/button', component: ButtonPageComponent, title: 'Button — Aurora' },
  {
    path: 'angular/setup',
    component: AngularSetupPageComponent,
    title: 'Подключение Angular — Aurora',
  },
  {
    path: 'angular/localization',
    component: LocalizationPageComponent,
    title: 'Локализация — Aurora',
  },
  {
    path: 'angular/adding-components',
    component: AddingComponentsPageComponent,
    title: 'Добавление компонентов — Aurora',
  },
  {
    path: 'migration/breakpoints',
    component: BreakpointMigrationPageComponent,
    title: 'Брейкпоинты: решения по миграции — Aurora',
  },
  {
    path: 'documents/typography-migration',
    component: TypographyMigrationPageComponent,
    title: 'Смена типографической системы — Aurora',
    data: { layout: 'document' },
  },
  {
    path: 'documents/angular-ui-kit',
    component: AngularUiKitPageComponent,
    title: 'Правила Angular UI kit — Aurora',
    data: { layout: 'document' },
  },
  {
    path: 'documents/design',
    component: DesignPageComponent,
    title: 'Дизайн-правила Aurora — Aurora',
    data: { layout: 'document' },
  },
  {
    path: 'documents/token-names',
    component: TokenNamesPageComponent,
    title: 'Регламент имён токенов — Aurora',
    data: { layout: 'document' },
  },
  {
    path: 'documents/release',
    component: ReleasePageComponent,
    title: 'Версии и публикация — Aurora',
    data: { layout: 'document' },
  },
  {
    path: 'documents/lint',
    component: LintPageComponent,
    title: 'Линтер системы — Aurora',
    data: { layout: 'document' },
  },
  { path: '**', component: NotFoundPageComponent, title: 'Страница не найдена — Aurora' },
];
