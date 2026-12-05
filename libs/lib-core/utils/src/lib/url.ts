/** Pure helpers: no Angular, MSAL or workspace imports, so this library almost never changes. */

/** The application root that a relative <base href> points to. */
export function appRootUrl(baseUri: string): string {
  return new URL('.', baseUri).href;
}

/** Drops the query string and fragment, so logs never carry IDs or search terms. */
export function withoutQuery(url: string): string {
  const end = url.search(/[?#]/);
  return end === -1 ? url : url.slice(0, end);
}

/** True when `url` is `prefix` or below it, on the same origin and at a path boundary. */
export function urlStartsWith(url: string, prefix: string, baseUri: string): boolean {
  const target = new URL(url, baseUri);
  const root = new URL(prefix, baseUri);
  if (target.origin !== root.origin) return false;
  if (target.pathname === root.pathname) return true;
  const folder = root.pathname.endsWith('/') ? root.pathname : `${root.pathname}/`;
  return target.pathname.startsWith(folder);
}

/** The entry with the most specific URL prefix that contains `url`, or null. */
export function longestPrefixMatch<T extends { readonly url: string }>(
  url: string,
  entries: readonly T[],
  baseUri: string,
): T | null {
  let best: T | null = null;
  let bestLength = -1;
  for (const entry of entries) {
    if (!urlStartsWith(url, entry.url, baseUri)) continue;
    const length = new URL(entry.url, baseUri).pathname.length;
    if (length > bestLength) {
      best = entry;
      bestLength = length;
    }
  }
  return best;
}

/** Accepts only an in-app path such as `/mfe1?tab=2`; rejects other sites (open redirects). */
export function safeReturnUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value.startsWith('/')) return null;
  if (value.startsWith('//') || value.startsWith('/\\')) return null;
  return value;
}
