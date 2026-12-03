import { APP_BASE_HREF } from '@angular/common';
import { ApplicationConfig, DOCUMENT, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import type { AppFederation } from '../app-federation';
import { provideUiRemote } from '@workspace/lib-ui-runtime';
import { routes } from './app.routes';

// Set by the Pages build. Local standalone servers use their public manifest.
declare const UI_RELEASE_MANIFEST: string | undefined;

export const appConfig = (federation: AppFederation): ApplicationConfig => ({
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Resolve a relative <base> once, including the parent base used by Pages route entries.
    {
      provide: APP_BASE_HREF,
      useFactory: (document: Document) => new URL(document.baseURI).pathname,
      deps: [DOCUMENT],
    },
    provideRouter(routes(federation), withComponentInputBinding()),
    provideUiRemote(federation.runtime, typeof UI_RELEASE_MANIFEST === 'undefined' ? undefined : UI_RELEASE_MANIFEST),
  ],
});
