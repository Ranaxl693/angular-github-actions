import { bootstrapApplication } from '@angular/platform-browser';
import type { AppFederation } from './app-federation';
import { appConfig } from './app/app.config';
import { App } from './app/app';

export function bootstrap(federation: AppFederation) {
  return bootstrapApplication(App, appConfig(federation));
}
