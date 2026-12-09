import { InjectionToken } from '@angular/core';
import type { Configuration, RedirectRequest } from '@azure/msal-browser';

/**
 * Everything that can differ between apps or environments lives here and is supplied by the
 * shell. Need a different cache, logging, authority or login prompt? Change the shell's config;
 * this library should not need an edit.
 */
export interface AuthConfig {
  readonly clientId: string;
  /** Full authority URL, e.g. `https://login.microsoftonline.com/<tenantId>`. */
  readonly authority: string;
  readonly redirectUri: string;
  readonly postLogoutRedirectUri?: string;
  readonly loginScopes: readonly string[];
  /** Extra login options such as `prompt`, `loginHint` or `domainHint`. */
  readonly loginRequest?: Omit<Partial<RedirectRequest>, 'scopes' | 'state' | 'account'>;
  /**
   * Final say over the MSAL configuration this library builds (cache, system, logging...).
   * Receives the default and returns the configuration to use.
   */
  readonly configureMsal?: (defaults: Configuration) => Configuration;
}

export const AUTH_CONFIG = new InjectionToken<AuthConfig>('AUTH_CONFIG');
