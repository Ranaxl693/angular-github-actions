import {
  fromPackageJson,
  mappingsFromWorkspace,
  withNativeFederation,
} from '@angular-architects/native-federation/config';

export function federationConfig(name, exposes, { shareLibCore = true, skipPackages = [] } = {}) {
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
      .patch(['@angular/common'], { includeSecondaries: { keepAll: true } }),
    sharedMappings: shareLibCore
      ? mappingsFromWorkspace({
          singleton: true,
          strictVersion: true,
          version: '1.0.0',
          requiredVersion: '1.0.0',
        }).filter(['@workspace/lib-core', '@workspace/lib-ui-runtime'])
      : [],
    skip: ['rxjs/ajax', 'rxjs/fetch', 'rxjs/testing', 'rxjs/webSocket', ...skipPackages],
    features: { denseChunking: true },
  });
}
