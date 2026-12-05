import { makeEnvironmentProviders, type Provider } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { errorLoggerInterceptor } from './error-logger-interceptor';
import { HTTP_ERROR_LOGGER, type HttpErrorLogger, PROTECTED_RESOURCES, type ProtectedResource } from './http-config';
import { tokenInterceptor } from './token-interceptor';

export interface ApiHttpOptions {
  readonly protectedResources: readonly ProtectedResource[];
  readonly errorLogger?: HttpErrorLogger;
}

/**
 * Register once in the shell. A TOKEN_PROVIDER must also be provided (provideAuth does).
 * The error logger runs outermost so it also sees responses to token-authenticated calls.
 */
export function provideApiHttp(options: ApiHttpOptions) {
  const providers: Provider[] = [
    provideHttpClient(withInterceptors([errorLoggerInterceptor, tokenInterceptor])),
    { provide: PROTECTED_RESOURCES, useValue: options.protectedResources },
  ];
  if (options.errorLogger) {
    providers.push({ provide: HTTP_ERROR_LOGGER, useValue: options.errorLogger });
  }
  return makeEnvironmentProviders(providers);
}
