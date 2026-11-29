import type { PluginOption } from 'vite';
import type { Config } from './config.js';
import { resolveConfig } from './lib/utils-build/config.js';
import { combinedPlugins } from './lib/vite-plugins/combined-plugins.js';

export type WakuPluginOptions = Omit<Config, 'vite'> & {
  /**
   * Automatically include `@vitejs/plugin-react`.
   * Set to `false` if you provide your own React Vite plugin in `vite.config.ts`.
   * Defaults to `true`.
   */
  react?: boolean;
};

export function waku(options?: WakuPluginOptions): PluginOption {
  const { react, ...wakuConfig } = options ?? {};
  const resolvedConfig = resolveConfig(wakuConfig);
  return combinedPlugins(resolvedConfig, {
    ...(react !== undefined ? { react } : {}),
  });
}

export default waku;
