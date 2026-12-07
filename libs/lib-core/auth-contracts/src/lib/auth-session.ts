import { InjectionToken, Signal, signal } from '@angular/core';

export interface AuthUser {
  readonly name: string;
  readonly username: string;
  readonly homeAccountId: string;
  readonly tenantId: string;
}

/** Read-only data contract for remotes. No MSAL client, tokens, or auth actions. */
export interface AuthSession {
  readonly user: Signal<AuthUser | null>;
  readonly signedIn: Signal<boolean>;
}

/** What a remote sees when no shell has provided auth, e.g. an MFE opened standalone. */
export const SIGNED_OUT_SESSION: AuthSession = Object.freeze({
  user: signal<AuthUser | null>(null).asReadonly(),
  signedIn: signal(false).asReadonly(),
});

/**
 * Provided by the shell through `provideAuth`, which overrides this default. Without a shell,
 * remotes get a signed-out session instead of a NullInjectorError, so every MFE still boots
 * standalone with no per-MFE provider to add.
 */
export const AUTH_SESSION = new InjectionToken<AuthSession>('AUTH_SESSION', {
  providedIn: 'root',
  factory: () => SIGNED_OUT_SESSION,
});
