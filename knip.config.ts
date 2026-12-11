import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  ignoreDependencies: [
    // Invoked through `yarn allow-scripts`, configured in `package.json`.
    '@lavamoat/allow-scripts',
  ],
};

export default config;
