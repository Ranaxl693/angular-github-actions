import { InjectionToken } from '@angular/core';

/**
 * The only thing HTTP code needs from authentication: an access token for some scopes.
 * Interceptors depend on this contract, never on MSAL, so auth changes do not rebuild them.
 */
export interface TokenProvider {
  getAccessToken(scopes: readonly string[]): Promise<string>;
}

export const TOKEN_PROVIDER = new InjectionToken<TokenProvider>('TOKEN_PROVIDER');
