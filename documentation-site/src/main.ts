import { DOCUMENT } from '@angular/common';
import { inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideDsLocale, provideDsToast } from '@primasoftllc/design-system/angular';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideDsLocale({ locale: 'ru-RU' }),
    provideDsToast({
      container: () => inject(DOCUMENT).getElementById('site-toasts')!,
    }),
  ],
}).catch((error) => console.error(error));
