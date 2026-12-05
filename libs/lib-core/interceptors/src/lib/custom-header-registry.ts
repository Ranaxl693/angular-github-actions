import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import type { CustomHeaderRule } from './http-config';

/**
 * Runtime header rules added by remotes (MFEs) without touching the shell's config.
 * A root singleton, shared through federation, so the shell's interceptor sees them.
 */
@Injectable({ providedIn: 'root' })
export class CustomHeaderRegistry {
  private readonly entries = signal<readonly CustomHeaderRule[]>([]);
  readonly rules = this.entries.asReadonly();

  /** Adds rules and returns a function that removes exactly these rules again. */
  register(rules: readonly CustomHeaderRule[]): () => void {
    const added = [...rules];
    this.entries.update((current) => [...current, ...added]);
    return () => this.entries.update((current) => current.filter((rule) => !added.includes(rule)));
  }
}

/**
 * Call in an MFE component's constructor (or any injection context). The headers apply while
 * that component lives and are removed when it is destroyed, e.g. when the user leaves the MFE.
 *
 * Prefer a `url` per rule: a header without one goes to every request, and a custom header on
 * a cross-origin request makes the browser send a CORS preflight that the API must allow.
 */
export function registerCustomHeaders(rules: readonly CustomHeaderRule[]): void {
  const unregister = inject(CustomHeaderRegistry).register(rules);
  inject(DestroyRef).onDestroy(unregister);
}
