import { bootstrapApplication } from '@angular/platform-browser';
// nx-ignore-next-line -- build-tool package; the runtime edge comes from federation-runtime
import type { NativeFederationResult } from '@angular-architects/native-federation';
import { appConfig } from './app/app.config';
import { App } from './app/app';

export function bootstrap(federation: NativeFederationResult) {
  return bootstrapApplication(App, appConfig(federation));
}
