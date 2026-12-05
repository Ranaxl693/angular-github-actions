import type { AuthConfig } from '@workspace/lib-core/auth';
import { appRootUrl } from '@workspace/lib-core/utils';
import { environment } from '../environments/environment';

/**
 * The shell's auth settings. Anything MSAL-specific that differs for this app belongs here
 * (login prompt, cache location, logging via `configureMsal`), not in the libraries.
 */
export function authConfig(baseUri: string): AuthConfig {
  const redirectUri = appRootUrl(baseUri);
  return {
    clientId: environment.auth.clientId,
    authority: `https://login.microsoftonline.com/${environment.auth.tenantId}`,
    redirectUri,
    postLogoutRedirectUri: redirectUri,
    loginScopes: environment.auth.loginScopes,
    loginRequest: { prompt: 'select_account' },
    // Example: keep the session across tabs instead of the library's sessionStorage default.
    // configureMsal: (defaults) => ({
    //   ...defaults,
    //   cache: { ...defaults.cache, cacheLocation: BrowserCacheLocation.LocalStorage },
    // }),
  };
}
