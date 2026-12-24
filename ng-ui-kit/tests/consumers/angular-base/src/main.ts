import { TimepickerDemo } from './timepicker-demo';
import { FilePickerDemo } from './file-picker-demo';
import { TreeDemo } from './tree-demo';
import { CalendarDemo } from './calendar-demo';
import { CardDemo } from './card-demo';
import { SkeletonDemo } from './skeleton-demo';
import { StepperDemo } from './stepper-demo';
import { AccordionDemo } from './accordion-demo';
import { ToastDemo } from './toast-demo';
import { BannerDemo } from './banner-demo';
import { FormFieldDemo } from './form-field-demo';
import { SpinnerDemo } from './spinner-demo';
import { SwitchDemo } from './switch-demo';
import { RadioGroupDemo } from './radio-group-demo';
import { MenuDemo } from './menu-demo';
import { TabsDemo } from './tabs-demo';
import { LabelsDemo } from './labels-demo';
import { CheckboxDemo } from './checkbox-demo';
import { FabDemo } from './fab-demo';
import { Component, inject, Injector, NgZone, provideZoneChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { ButtonDemo } from './button-demo';
import { IconDemo } from './icon-demo';
import {
  provideAurora,
  provideDsLocale,
  provideDsToast,
  AuroraScopeDirective,
  AuroraThemeService,
} from '@primasoftllc/design-system/ui-kit';
@Component({
  selector: 'app-root',
  imports: [
    AuroraScopeDirective,
    ButtonDemo,
    IconDemo,
    FabDemo,
    CheckboxDemo,
    SwitchDemo,
    RadioGroupDemo,
    MenuDemo,
    TabsDemo,
    LabelsDemo,
    BannerDemo,
    ToastDemo,
    SpinnerDemo,
    FormFieldDemo,
    AccordionDemo,
    StepperDemo,
    CardDemo,
    SkeletonDemo,
    CalendarDemo,
    TimepickerDemo,
    FilePickerDemo,
    TreeDemo,
  ],
  template: `<h1>Angular core</h1>
    <section auroraScope density="compact">
      <button id="theme-toggle" (click)="toggle()">Переключить оформление</button>
    </section>
    <button-demo />
    <icon-demo />
    <fab-demo />
    <checkbox-demo />
    <switch-demo />
    <radio-group-demo />
    <menu-demo />
    <tabs-demo />
    <labels-demo />
    <banner-demo />
    <toast-demo />
    <spinner-demo />
    <form-field-demo />
    <accordion-demo />
    <stepper-demo />
    <card-demo />
    <skeleton-demo />
    <calendar-demo />
    <timepicker-demo />
    <file-picker-demo />
    <tree-demo />`,
  host: { '[attr.data-zone]': 'inAngularZone' },
})
class Root {
  readonly inAngularZone = NgZone.isInAngularZone();
  private readonly injector = inject(Injector);
  toggle() {
    const service = this.injector.get(AuroraThemeService);
    service.setAppearance(service.appearance() === 'dark' ? 'light' : 'dark');
  }
}
bootstrapApplication(Root, {
  providers: [
    provideZoneChangeDetection(),
    ...provideAurora({ theme: 'RED2' }),
    provideDsLocale({ locale: 'ru-RU' }),
    provideDsToast(),
  ],
}).catch((error) => {
  console.error(error);
  throw error;
});
