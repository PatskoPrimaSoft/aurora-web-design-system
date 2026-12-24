import {ApplicationConfig, provideZoneChangeDetection} from '@angular/core';
import {provideAurora} from '@primasoftllc/design-system/ui-kit';

export const appConfig: ApplicationConfig = {
  providers: [provideZoneChangeDetection(), ...provideAurora({theme: 'DEFAULT'})],
};
