import { DOCUMENT, inject } from '@angular/core';
import type { HttpInterceptorFn } from '@angular/common/http';
import { TOKEN_PROVIDER } from '@workspace/lib-core/auth-contracts';
import { longestPrefixMatch } from '@workspace/lib-core/utils';
import { from, switchMap } from 'rxjs';
import { PROTECTED_RESOURCES } from './http-config';

/** Adds `Authorization: Bearer` only to requests for a configured protected resource. */
export const tokenInterceptor: HttpInterceptorFn = (request, next) => {
  const resources = inject(PROTECTED_RESOURCES);
  const baseUri = inject(DOCUMENT).baseURI;
  const resource = longestPrefixMatch(request.url, resources, baseUri);
  if (!resource || request.headers.has('Authorization')) return next(request);

  const tokens = inject(TOKEN_PROVIDER);
  return from(tokens.getAccessToken(resource.scopes)).pipe(
    switchMap((token) =>
      next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })),
    ),
  );
};
