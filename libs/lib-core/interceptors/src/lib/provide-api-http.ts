import { type EnvironmentProviders, makeEnvironmentProviders, type Provider } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { customHeaderInterceptor } from './custom-header-interceptor';
import { errorLoggerInterceptor } from './error-logger-interceptor';
import {
  CUSTOM_HEADERS,
  type CustomHeaderRule,
  HTTP_ERROR_LOGGER,
  type HttpErrorLogger,
  PROTECTED_RESOURCES,
  type ProtectedResource,
} from './http-config';
import { tokenInterceptor } from './token-interceptor';

export interface ApiHttpOptions {
  readonly protectedResources: readonly ProtectedResource[];
  readonly errorLogger?: HttpErrorLogger;
  /** Extra headers such as a correlation ID, app name or API subscription key. */
  readonly customHeaders?: readonly CustomHeaderRule[];
}

/**
 * Register once in the shell. A TOKEN_PROVIDER must also be provided (provideAuth does).
 * Order: error logger (outermost, sees every failure), custom headers, then the token.
 */
export function provideApiHttp(options: ApiHttpOptions) {
  const providers: (Provider | EnvironmentProviders)[] = [
    provideHttpClient(
      withInterceptors([errorLoggerInterceptor, customHeaderInterceptor, tokenInterceptor]),
    ),
    { provide: PROTECTED_RESOURCES, useValue: options.protectedResources },
    { provide: CUSTOM_HEADERS, useValue: options.customHeaders ?? [] },
  ];
  if (options.errorLogger) {
    providers.push({ provide: HTTP_ERROR_LOGGER, useValue: options.errorLogger });
  }
  return makeEnvironmentProviders(providers);
}
