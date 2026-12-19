import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { routes } from './routes';

const APP_DIR = fileURLToPath(new URL('../app', import.meta.url));

async function routePathsOnDisk(): Promise<string[]> {
  const files = await readdir(APP_DIR, { recursive: true });
  return files
    .filter((file) => file.endsWith('/route.ts'))
    .map((file) => file.replace(/\/route\.ts$/, '').replace(/\([^)/]+\)\//g, ''))
    .map((path) => `/${path}`)
    .sort();
}

describe('routes', () => {
  it('mounts exactly the route.ts files under src/app, at their folder path', async () => {
    expect(Object.keys(routes).sort()).toEqual(await routePathsOnDisk());
  });
});
