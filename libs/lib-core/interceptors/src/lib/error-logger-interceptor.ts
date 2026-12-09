import { inject } from '@angular/core';
import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { withoutQuery } from '@workspace/lib-core/utils';
import { catchError, throwError } from 'rxjs';
import { HTTP_ERROR_LOGGER } from './http-config';

/** Reports failed HTTP calls and rethrows, so callers still handle the error themselves. */
export const errorLoggerInterceptor: HttpInterceptorFn = (request, next) => {
  const logger = inject(HTTP_ERROR_LOGGER);
  const started = Date.now();
  return next(request).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        logger.log({
          method: request.method,
          url: withoutQuery(request.url),
          status: error.status,
          statusText: error.statusText,
          durationMs: Date.now() - started,
        });
      }
      return throwError(() => error);
    }),
  );
};
