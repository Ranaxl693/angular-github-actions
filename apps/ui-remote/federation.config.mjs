import { federationConfig } from '../../tools/federation.config.mjs';

export default federationConfig(
  'lib-ui',
  {
    './Card': './apps/ui-remote/src/lib/card.ts',
    './Button': './apps/ui-remote/src/lib/button.ts',
  },
  { shareLibCore: false },
);
