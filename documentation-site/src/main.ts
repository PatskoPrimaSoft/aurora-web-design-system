import { DOCUMENT, inject, provideZoneChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideDsLocale, provideDsToast } from '@primasoftllc/design-system/ui-kit';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [
    provideZoneChangeDetection(),
    provideRouter(routes),
    provideDsLocale({ locale: 'ru-RU' }),
    provideDsToast({
      container: () => inject(DOCUMENT).getElementById('site-toasts')!,
    }),
  ],
}).catch((error) => console.error(error));
