import { computed, inject, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { MSAL_INSTANCE, MsalBroadcastService, MsalService } from '@azure/msal-angular';
import { BrowserCacheLocation, Configuration, PublicClientApplication } from '@azure/msal-browser';
import {
  AUTH_SESSION,
  type AuthSession,
  TOKEN_PROVIDER,
  type TokenProvider,
} from '@workspace/lib-core/auth-contracts';
import { AUTH_CONFIG, AuthConfig } from './auth-config';
import { AuthService } from './auth-service';

/** The configuration used when the shell does not override it with `configureMsal`. */
export function defaultMsalConfiguration(config: AuthConfig): Configuration {
  return {
    auth: {
      clientId: config.clientId,
      authority: config.authority,
      redirectUri: config.redirectUri,
      postLogoutRedirectUri: config.postLogoutRedirectUri ?? config.redirectUri,
    },
    cache: { cacheLocation: BrowserCacheLocation.SessionStorage },
  };
}

/**
 * Register once in the shell root. Federated components inherit these providers.
 * Provides the read-only AUTH_SESSION for remotes and the TOKEN_PROVIDER for interceptors.
 */
export function provideAuth(config: AuthConfig) {
  return makeEnvironmentProviders([
    { provide: AUTH_CONFIG, useValue: config },
    {
      provide: MSAL_INSTANCE,
      useFactory: () => {
        const defaults = defaultMsalConfiguration(config);
        return new PublicClientApplication(config.configureMsal?.(defaults) ?? defaults);
      },
    },
    MsalService,
    MsalBroadcastService,
    {
      provide: TOKEN_PROVIDER,
      useFactory: (): TokenProvider => {
        const auth = inject(AuthService);
        return Object.freeze({ getAccessToken: (scopes: readonly string[]) => auth.getAccessToken(scopes) });
      },
    },
    {
      provide: AUTH_SESSION,
      useFactory: (): AuthSession => {
        const auth = inject(AuthService);
        return Object.freeze({
          signedIn: auth.signedIn,
          user: computed(() => {
            const account = auth.account();
            return account
              ? Object.freeze({
                  name: account.name ?? account.username,
                  username: account.username,
                  homeAccountId: account.homeAccountId,
                  tenantId: account.tenantId,
                })
              : null;
          }),
        });
      },
    },
    provideAppInitializer(() => inject(AuthService).initialize()),
  ]);
}
