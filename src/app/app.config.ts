import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({
        // Open each new page at the top, and go back to the old position on Back/Forward.
        scrollPositionRestoration: 'enabled',
        // Links with a fragment (e.g. /#how-it-works) scroll to that section.
        // The sticky-header offset for this is set in app.ts.
        anchorScrolling: 'enabled',
      }),
    ),
    provideClientHydration(withEventReplay())
  ]
};
