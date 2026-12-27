import http from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeServer, startServer } from '@/server/index';
import { AppStorage, defaultStorage } from '@/server/storage';
import type { UserProfile } from '@/types/api';

let server: http.Server;
let baseUrl: string;

const adminActor: UserProfile = {
  id: 'usr_admin_1',
  email: 'admin@store.vn',
  fullName: 'Store Administrator',
  role: 'Admin',
};

// Signs in via HTTP and returns the session bearer token.
async function loginAs(email: string, password: string): Promise<string> {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const json = await res.json();
  return json.data.token as string;
}

describe('Resolving failed-delivery issues after return transitions', () => {
  beforeAll(async () => {
    server = await startServer(0);
    const addr = server.address();
    if (addr && typeof addr !== 'string') {
      baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;
    }
  });

  afterAll(async () => {
    await closeServer(server);
  });

  beforeEach(() => {
    defaultStorage.reset();
  });

  // SRS: FR-50, BR-06
  it('blocks resolving a three-attempt failed-delivery issue before moving the order to returning', () => {
    const storage = new AppStorage();
    expect(() =>
      storage.resolveIssue('iss_2', { resolutionNotes: 'Too early' }, adminActor)
    ).toThrow(/chuyển hoàn/);
  });

  // SRS: FR-45, FR-46, FR-50, BR-06 (T7, T8)
  it('allows resolving a three-attempt failed-delivery issue when the order is already returned to the seller', async () => {
    const token = await loginAs('admin@store.vn', 'Password123!');
    const headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    const returnRes = await fetch(`${baseUrl}/shipments/shp_sum_8/return`, {
      method: 'POST',
      headers,
    });
    expect(returnRes.status).toBe(200);

    const confirmRes = await fetch(`${baseUrl}/shipments/shp_sum_8/confirm-returned`, {
      method: 'POST',
      headers,
    });
    expect(confirmRes.status).toBe(200);

    const resolveRes = await fetch(`${baseUrl}/issues/iss_2/resolve`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ resolutionNotes: 'Seller confirmed receipt of returned goods' }),
    });
    expect(resolveRes.status).toBe(200);
    const body = await resolveRes.json();
    expect(body.data.resolved).toBe(true);
    expect(body.data.resolutionNotes).toBe('Seller confirmed receipt of returned goods');
  });
});
