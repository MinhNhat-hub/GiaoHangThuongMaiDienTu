import { describe, expect, it } from 'vitest';
import { shouldAutoStartServer } from '@/server/index';

describe('Standalone server auto-start detection', () => {
  // SRS: none, technical test
  it('returns true when launched through vite-node without script path in argv', () => {
    const argv = [
      'C:\\Program Files\\nodejs\\node.exe',
      'E:\\project\\node_modules\\vite-node\\vite-node.mjs',
    ];
    expect(shouldAutoStartServer(argv, { NODE_ENV: 'development' })).toBe(true);
  });

  // SRS: none, technical test
  it('returns true when launched directly with node on src/server/index.ts', () => {
    const argv = ['node', 'src/server/index.ts'];
    expect(shouldAutoStartServer(argv, {})).toBe(true);
  });

  // SRS: none, technical test
  it('returns true when RUN_STANDALONE is set to true', () => {
    expect(shouldAutoStartServer(['node', 'script.js'], { RUN_STANDALONE: 'true' })).toBe(true);
  });

  // SRS: none, technical test
  it('returns false when running under vitest even if argv points to vite-node', () => {
    const argv = ['node', 'node_modules/vite-node/vite-node.mjs'];
    expect(shouldAutoStartServer(argv, { VITEST: 'true' })).toBe(false);
  });

  // SRS: none, technical test
  it('returns false when imported from another non-server script', () => {
    const argv = ['node', 'node_modules/vite/bin/vite.js', 'dev'];
    expect(shouldAutoStartServer(argv, {})).toBe(false);
  });
});
