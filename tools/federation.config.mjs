import {
  fromPackageJson,
  mappingsFromWorkspace,
  withNativeFederation,
} from '@angular-architects/native-federation/config';

export function federationConfig(name, exposes, { shareLibCore = true } = {}) {
  return withNativeFederation({
    name,
    exposes,
    shared: fromPackageJson({
      singleton: true,
      strictVersion: true,
      requiredVersion: 'auto',
      build: 'package',
    })
      .patch(['@angular/core'], { includeSecondaries: { keepAll: true } })
      // Standalone MFE bootstrap can use common/http outside the exposed component graph.
      .patch(['@angular/common'], { includeSecondaries: { keepAll: true } })
      // Only @workspace/lib-core/auth imports MSAL. Keep it a singleton anyway so a
      // second shell or a future remote can never load a second MSAL instance.
      .patch(['@azure/msal-angular', '@azure/msal-browser'], {
        includeSecondaries: { keepAll: true },
      }),
    sharedMappings: shareLibCore
      ? mappingsFromWorkspace({
          singleton: true,
          strictVersion: true,
          version: '1.0.0',
          requiredVersion: '1.0.0',
        }).filter([
          // Shared singletons: AUTH_SESSION and TOKEN_PROVIDER must be the same token objects
          // in the shell and every remote, or inject() in a remote finds nothing.
          '@workspace/lib-core/auth-contracts',
          '@workspace/lib-core/auth',
          '@workspace/lib-core/interceptors',
          '@workspace/lib-core/state',
          '@workspace/lib-core/utils',
          '@workspace/lib-ui-runtime',
        ])
      : [],
    skip: ['rxjs/ajax', 'rxjs/fetch', 'rxjs/testing', 'rxjs/webSocket'],
    features: { denseChunking: true },
  });
}
