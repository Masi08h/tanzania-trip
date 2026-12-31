// @vitest-environment node
import { resolveConfig } from 'vite';
import { afterEach, expect, test, vi } from 'vitest';

afterEach(() => vi.unstubAllEnvs());

/** Whether a build of this branch is told where the family's database is. */
async function hasDatabase(branch?: string) {
  vi.stubEnv('CF_PAGES_BRANCH', branch);
  vi.resetModules();
  const { env } = await resolveConfig({ configFile: 'vite.config.ts' }, 'build', 'production');
  return Object.keys(env).some((name) => name.includes('SUPABASE'));
}

test('only the real site gets the real database', async () => {
  expect(await hasDatabase('main')).toBe(true);
  expect(await hasDatabase()).toBe(true);
  expect(await hasDatabase('places')).toBe(false);
});
