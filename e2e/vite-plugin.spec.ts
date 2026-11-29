import { exec } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { expect } from '@playwright/test';
import {
  debugChildProcess,
  getAvailablePort,
  runShell,
  terminate,
  test,
  waitForHydration,
  waitForPortReady,
} from './utils.js';

const execAsync = promisify(exec);

const fixtureDir = fileURLToPath(
  new URL('./fixtures/vite-plugin', import.meta.url),
);
const viteBin = fileURLToPath(
  new URL('../packages/waku/node_modules/vite/bin/vite.js', import.meta.url),
);

test.describe('vite-plugin (direct Vite CLI)', () => {
  let port: number;
  let stopApp: () => Promise<void>;

  test.beforeAll(async ({ mode }) => {
    port = await getAvailablePort();
    if (mode === 'PRD') {
      rmSync(join(fixtureDir, 'dist'), { recursive: true, force: true });
      await execAsync(`node ${viteBin} build`, { cwd: fixtureDir });
    }
    const cmd =
      mode === 'DEV'
        ? `node ${viteBin} --port ${port} --strictPort`
        : `node ${viteBin} preview --port ${port} --strictPort`;
    const cp = runShell(cmd, fixtureDir);
    debugChildProcess(cp, fileURLToPath(import.meta.url));
    await waitForPortReady(port);
    stopApp = async () => {
      await terminate(cp);
    };
  });

  test.afterAll(async () => {
    await stopApp();
  });

  test('renders static page, env vars, hydration, server action, and dynamic navigation', async ({
    page,
  }) => {
    const rscRequests: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/app/MY_RSC/')) {
        rscRequests.push(req.url());
      }
    });

    await page.goto(`http://localhost:${port}/app/`);
    await waitForHydration(page);

    await expect(
      page.getByRole('heading', { name: 'Vite Plugin Home' }),
    ).toBeVisible();
    await expect(page.getByTestId('server-public-env')).toHaveText(
      'server-public-env:hello-from-env',
    );
    await expect(page.getByTestId('server-secret-env')).toHaveText(
      'server-secret-env:secret-from-env',
    );
    await expect(page.getByTestId('client-public-env')).toHaveText(
      'client-env:hello-from-env',
    );

    await page.getByTestId('increment').click();
    await expect(page.getByTestId('count')).toHaveText('count:1');

    await page.getByTestId('run-action').click();
    await expect(page.getByTestId('action-result')).toHaveText(
      'action:clicks-1:secret-from-env',
    );
    expect(rscRequests.length).toBeGreaterThan(0);

    await page.getByRole('link', { name: 'Dynamic' }).click();
    await expect(
      page.getByRole('heading', { name: 'Dynamic Page' }),
    ).toBeVisible();
    await expect(page.getByTestId('dynamic-secret')).toHaveText(
      'dynamic-secret:secret-from-env',
    );
  });

  test(
    'vite build output runs directly with node dist/serve-node.js',
    { tag: '@prd' },
    async ({ page }) => {
      expect(existsSync(join(fixtureDir, 'dist/public/index.html'))).toBe(true);
      expect(existsSync(join(fixtureDir, 'dist/serve-node.js'))).toBe(true);

      const nodePort = await getAvailablePort();
      const cp = runShell(
        `PORT=${nodePort} SECRET_SERVER_VALUE=from-node-start node dist/serve-node.js`,
        fixtureDir,
      );
      debugChildProcess(cp, fileURLToPath(import.meta.url));
      try {
        await waitForPortReady(nodePort);
        await page.goto(`http://localhost:${nodePort}/app/dynamic`);
        await waitForHydration(page);
        await expect(
          page.getByRole('heading', { name: 'Dynamic Page' }),
        ).toBeVisible();
        await expect(page.getByTestId('dynamic-secret')).toHaveText(
          'dynamic-secret:from-node-start',
        );
      } finally {
        await terminate(cp);
      }
    },
  );
});
