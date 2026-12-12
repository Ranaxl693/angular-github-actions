import { federationConfig } from '../../tools/federation.config.mjs';

export default federationConfig(
  'lib-ui',
  {
    './Card': './apps/lib-ui-remote/src/lib/card.ts',
    './Button': './apps/lib-ui-remote/src/lib/button.ts',
    './Input': './apps/lib-ui-remote/src/lib/input.ts',
  },
  { shareLibCore: false },
);
