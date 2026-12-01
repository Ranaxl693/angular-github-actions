import { initFederation } from '@angular-architects/native-federation';

const provider = location.port === '4201' && location.pathname === '/'
  ? 'http://localhost:4203/remoteEntry.json'
  : new URL('../ui-runtime/remoteEntry.json', document.baseURI).href;

initFederation({ 'ui-runtime': provider })
  .then(() => import('./bootstrap'))
  .catch((error: unknown) => console.error('Federation bootstrap failed', error));
