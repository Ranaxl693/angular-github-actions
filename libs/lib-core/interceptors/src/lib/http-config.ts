import { InjectionToken } from '@angular/core';

/** An API the token interceptor attaches a bearer token to, with the scopes that API needs. */
export interface ProtectedResource {
  /** Absolute URL or app-relative path prefix, e.g. `https://api.example.com/v1`. */
  readonly url: string;
  readonly scopes: readonly string[];
}

/** What the error logger receives. Never headers or bodies: they can hold tokens or PHI. */
export interface HttpErrorReport {
  readonly method: string;
  /** URL without query string or fragment. */
  readonly url: string;
  readonly status: number;
  readonly statusText: string;
  readonly durationMs: number;
}

export interface HttpErrorLogger {
  log(report: HttpErrorReport): void;
}

/** Supplied by the app; an empty list means no request gets a token. */
export const PROTECTED_RESOURCES = new InjectionToken<readonly ProtectedResource[]>(
  'PROTECTED_RESOURCES',
  { factory: () => [] },
);

/** Supplied by the app to send errors to App Insights or similar; defaults to the console. */
export const HTTP_ERROR_LOGGER = new InjectionToken<HttpErrorLogger>('HTTP_ERROR_LOGGER', {
  factory: () => ({ log: (report) => console.error('[http]', report) }),
});
