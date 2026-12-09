/**
 * Public SPA identifiers only; never put a client secret in a browser application.
 * Each environment can point to its own app registration and APIs without touching the libraries.
 */
export const environment = {
  environmentName: 'PRODUCTION',
  auth: {
    clientId: '71a701a8-73f5-41a0-a165-6a88619dcd7e',
    tenantId: 'a5029e0a-de26-4653-bc21-97b7eccf2897',
    loginScopes: ['openid', 'profile'],
  },
  /** APIs that get a bearer token, e.g. { url: 'https://api.example.com/v1', scopes: ['api://<app-id>/read'] }. */
  protectedResources: [] as { url: string; scopes: string[] }[],
} as const;
