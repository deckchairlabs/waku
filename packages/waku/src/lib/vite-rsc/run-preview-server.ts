import * as vite from 'vite';
import type { PreviewServer } from './preview.js';

const isInlineConfig = (
  value: vite.PluginOption | vite.InlineConfig,
): value is vite.InlineConfig =>
  Boolean(
    value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    'configFile' in value,
  );

export async function runPreviewServer(
  pluginsOrConfig: vite.PluginOption | vite.InlineConfig,
): Promise<PreviewServer> {
  const inlineConfig: vite.InlineConfig = isInlineConfig(pluginsOrConfig)
    ? pluginsOrConfig
    : { configFile: false, plugins: [pluginsOrConfig] };
  const server = await vite.preview(inlineConfig);
  return {
    baseUrl: server.resolvedUrls!.local[0]!,
    middlewares: {
      use: (fn) => server.middlewares.use(fn),
    },
    close: () => server.close(),
  };
}
