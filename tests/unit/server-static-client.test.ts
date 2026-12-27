// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { closeServer, createHttpServer } from '@/server/index';

let root: string;
let server: http.Server;
let port: number;

// Sends a request without normalizing the path, so traversal attempts reach the server intact.
function request(requestPath: string, method = 'GET') {
  return new Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string }>((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path: requestPath, method }, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body }));
    });
    req.on('error', reject);
    req.end();
  });
}

describe('Serving the built client', () => {
  beforeAll(async () => {
    root = mkdtempSync(path.join(tmpdir(), 'client-'));
    const clientDir = path.join(root, 'dist');
    mkdirSync(path.join(clientDir, 'assets'), { recursive: true });
    writeFileSync(path.join(clientDir, 'index.html'), '<div id="root"></div>');
    writeFileSync(path.join(clientDir, 'assets', 'app.js'), 'console.log(1);');
    writeFileSync(path.join(root, 'secret.txt'), 'top-secret');
    server = createHttpServer(clientDir);
    await new Promise<void>((resolve) => server.listen(0, resolve));
    port = (server.address() as AddressInfo).port;
  });

  afterAll(async () => {
    await closeServer(server);
    rmSync(root, { recursive: true, force: true });
  });

  // SRS: OE-1
  it('returns the app page for the root and for client routes', async () => {
    for (const route of ['/', '/login', '/admin/orders/ord_1?tab=history']) {
      const res = await request(route);
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toContain('text/html');
      expect(res.headers['cache-control']).toBe('no-cache');
      expect(res.body).toContain('id="root"');
    }
  });

  // SRS: none, technical test
  it('returns built assets with their type and long-lived caching', async () => {
    const res = await request('/assets/app.js');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/javascript');
    expect(res.headers['cache-control']).toContain('immutable');
    expect(res.body).toBe('console.log(1);');
  });

  // SRS: none, technical test
  it('returns 404 for a missing asset instead of the app page', async () => {
    expect((await request('/assets/missing.js')).status).toBe(404);
  });

  // SRS: none, technical test
  it('sends no body for HEAD requests', async () => {
    const res = await request('/', 'HEAD');
    expect(res.status).toBe(200);
    expect(res.body).toBe('');
  });

  // SRS: none, technical test
  it('never returns files outside the client folder', async () => {
    for (const attempt of ['/../secret.txt', '/%2e%2e/secret.txt', '/..%2fsecret.txt', '/..%5csecret.txt']) {
      expect((await request(attempt)).body).not.toContain('top-secret');
    }
  });

  // SRS: none, technical test
  it('rejects malformed paths without crashing', async () => {
    expect((await request('/%E0%A4%A')).status).toBe(400);
    expect((await request('/')).status).toBe(200);
  });

  // SRS: none, technical test
  it('still routes API requests to the API', async () => {
    const res = await request('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.headers['content-type']).toContain('application/json');
  });
});

describe('Seed account password', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  // SRS: none, technical test
  it('uses the configured password instead of the default one', async () => {
    vi.stubEnv('SEED_ACCOUNT_PASSWORD', 'Configured-Pass-9');
    vi.resetModules();
    const { SEED_USERS } = await import('@/server/seedData');
    const { verifyPassword } = await import('@/server/auth');
    for (const user of SEED_USERS) {
      expect(verifyPassword('Configured-Pass-9', user.passwordHash)).toBe(true);
      expect(verifyPassword('Password123!', user.passwordHash)).toBe(false);
    }
  });
});
