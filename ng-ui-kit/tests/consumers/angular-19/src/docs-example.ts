import {ApplicationConfig} from '@angular/core';
import {provideAurora} from '@primasoftllc/design-system/ui-kit';

export const appConfig: ApplicationConfig = {
  providers: [...provideAurora({theme: 'DEFAULT'})],
};
