import { initializeApps } from './app-federation';

initializeApps()
  .then((federation) => import('./bootstrap').then(({ bootstrap }) => bootstrap(federation)))
  .catch((error: unknown) => console.error('Federation bootstrap failed', error));
