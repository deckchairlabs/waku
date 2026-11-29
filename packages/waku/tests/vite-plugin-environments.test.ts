import type { PluginOption, UserConfig } from 'vite';
import { expect, test } from 'vitest';
import type { Config } from '../src/config.js';
import * as internals from '../src/internals.js';
import { environmentsPlugin } from '../src/lib/vite-plugins/environments.js';
import { unstable_resolveConfig as resolveConfig } from '../src/vite-plugins.js';
import waku from '../src/vite.js';

const runConfigHook = async (
  config: Config,
  userConfig: UserConfig = {},
): Promise<UserConfig> => {
  const plugin = environmentsPlugin(resolveConfig(config));
  const hook = plugin.config;
  if (!(typeof hook === 'function')) {
    throw new Error('Plugin config is not defined');
  }
  return (await hook.call({} as never, userConfig, {
    command: 'build',
    mode: 'production',
  })) as UserConfig;
};

const flattenPluginNames = (plugins: PluginOption): string[] => {
  if (!plugins) {
    return [];
  }
  if (Array.isArray(plugins)) {
    return plugins.flatMap((plugin) => flattenPluginNames(plugin));
  }
  if (typeof plugins === 'object' && 'name' in plugins && plugins.name) {
    return [plugins.name];
  }
  return [];
};

test('internals exposes only runtime APIs', () => {
  expect(Object.keys(internals).sort()).toEqual([
    'unstable_constants',
    'unstable_consumeMultiplexedStream',
    'unstable_honoMiddleware',
    'unstable_produceMultiplexedStream',
  ]);
});

test('uses basePath as the default Vite base', async () => {
  const config = await runConfigHook({
    basePath: '/custom/base/',
  });

  expect(config.base).toBe('/custom/base/');
});

test('lets user-provided Vite base override basePath', async () => {
  const config = await runConfigHook({
    basePath: '/custom/base/',
    vite: {
      base: 'https://cdn.example.com/assets/',
    },
  });

  expect(config.base).toBe('https://cdn.example.com/assets/');
});

test('preserves direct Vite userConfig.base over basePath', async () => {
  const config = await runConfigHook(
    {
      basePath: '/custom/base/',
    },
    {
      base: 'https://cdn.example.com/assets/',
    },
  );

  expect(config.base).toBeUndefined();
});

test('waku/vite plugin includes react plugin by default and allows opting out', () => {
  const defaultNames = flattenPluginNames(waku());
  expect(defaultNames.some((name) => name.startsWith('vite:react'))).toBe(true);

  const withoutReactNames = flattenPluginNames(waku({ react: false }));
  expect(withoutReactNames.some((name) => name.startsWith('vite:react'))).toBe(
    false,
  );
});
