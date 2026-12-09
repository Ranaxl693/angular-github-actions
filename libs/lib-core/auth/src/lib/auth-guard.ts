import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth-service';

/** The shell owns authentication; remote routes inherit its root auth instance. */
export const authGuard: CanActivateFn = async (_route, state) => {
  // Inject before the first await: the injection context ends there.
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.initialize();
  if (auth.signedIn()) {
    const returnUrl = auth.consumeReturnUrl();
    return returnUrl && returnUrl !== state.url ? router.parseUrl(returnUrl) : true;
  }
  await auth.signIn(state.url);
  return false;
};
