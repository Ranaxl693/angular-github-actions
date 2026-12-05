import { DOCUMENT, inject } from '@angular/core';
import type { HttpInterceptorFn } from '@angular/common/http';
import { urlStartsWith } from '@workspace/lib-core/utils';
import { CustomHeaderRegistry } from './custom-header-registry';
import { CUSTOM_HEADERS } from './http-config';

/**
 * Adds configured headers to matching requests. Precedence for the same header name:
 * set by the caller on the request > registered by an MFE at runtime > shell config.
 */
export const customHeaderInterceptor: HttpInterceptorFn = (request, next) => {
  const rules = [...inject(CustomHeaderRegistry).rules(), ...inject(CUSTOM_HEADERS)];
  if (rules.length === 0) return next(request);
  const baseUri = inject(DOCUMENT).baseURI;

  const headers: Record<string, string> = {};
  for (const rule of rules) {
    if (rule.url !== undefined && !urlStartsWith(request.url, rule.url, baseUri)) continue;
    for (const [name, value] of Object.entries(rule.headers)) {
      if (request.headers.has(name) || name in headers) continue;
      headers[name] = typeof value === 'function' ? value() : value;
    }
  }
  return Object.keys(headers).length ? next(request.clone({ setHeaders: headers })) : next(request);
};
