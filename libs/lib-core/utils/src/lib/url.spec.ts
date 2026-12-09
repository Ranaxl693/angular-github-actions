import { appRootUrl, longestPrefixMatch, safeReturnUrl, urlStartsWith, withoutQuery } from './url';

const base = 'https://app.example.com/portal/';

describe('url utils', () => {
  it('resolves the application root from a base URI', () => {
    expect(appRootUrl('https://app.example.com/portal/index.html')).toBe(base);
  });

  it('removes query and fragment', () => {
    expect(withoutQuery('/api/members?id=42#x')).toBe('/api/members');
    expect(withoutQuery('/api/members')).toBe('/api/members');
  });

  it('matches only at a path boundary on the same origin', () => {
    expect(urlStartsWith('https://api.example.com/v1/x', 'https://api.example.com/v1', base)).toBe(true);
    expect(urlStartsWith('https://api.example.com/v10/x', 'https://api.example.com/v1', base)).toBe(false);
    expect(urlStartsWith('https://evil.example.com/v1', 'https://api.example.com/v1', base)).toBe(false);
    expect(urlStartsWith('api/orders', '/portal/api', base)).toBe(true);
  });

  it('prefers the most specific prefix', () => {
    const entries = [
      { url: 'https://api.example.com/', id: 'all' },
      { url: 'https://api.example.com/admin', id: 'admin' },
    ];
    expect(longestPrefixMatch('https://api.example.com/admin/users', entries, base)?.id).toBe('admin');
    expect(longestPrefixMatch('https://api.example.com/orders', entries, base)?.id).toBe('all');
    expect(longestPrefixMatch('https://other.example.com/', entries, base)).toBeNull();
  });

  it('allows only in-app return URLs', () => {
    expect(safeReturnUrl('/mfe1?tab=2')).toBe('/mfe1?tab=2');
    expect(safeReturnUrl('//evil.example.com')).toBeNull();
    expect(safeReturnUrl('/\\evil.example.com')).toBeNull();
    expect(safeReturnUrl('https://evil.example.com')).toBeNull();
    expect(safeReturnUrl(undefined)).toBeNull();
  });
});
