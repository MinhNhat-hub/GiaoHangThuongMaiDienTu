import http from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { closeServer, startServer } from '@/server/index';
import { defaultStorage } from '@/server/storage';
import { sseManager } from '@/server/events';

let server: http.Server;
let baseUrl: string;

async function loginAs(email: string, password: string): Promise<string> {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const json = await res.json();
  return json.data.token as string;
}

describe('Real-time order status change payload actor fields', () => {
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
    vi.restoreAllMocks();
  });

  // SRS: FR-24, RT-1, RT-2
  it('includes changedByName and changedByEmail when shipper updates shipment status', async () => {
    const broadcastSpy = vi.spyOn(sseManager, 'broadcast');
    const shipperToken = await loginAs('shipper@store.vn', 'Password123!');

    const res = await fetch(`${baseUrl}/shipments/shp_sum_2/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${shipperToken}`,
      },
      body: JSON.stringify({ action: 'START_DELIVERY' }),
    });

    expect(res.status).toBe(200);
    const statusCall = broadcastSpy.mock.calls.find(([event]) => event === 'order.status_changed');
    expect(statusCall).toBeDefined();
    const payload = statusCall?.[1] as Record<string, unknown>;
    expect(payload.changedBy).toBe('shp_1');
    expect(payload.changedByName).toBe('Nguyen Van Shipper');
    expect(payload.changedByEmail).toBe('shipper@store.vn');
  });

  // SRS: FR-24, RT-1, RT-2
  it('includes changedByName and changedByEmail when admin assigns a shipment', async () => {
    const broadcastSpy = vi.spyOn(sseManager, 'broadcast');
    const adminToken = await loginAs('admin@store.vn', 'Password123!');

    const res = await fetch(`${baseUrl}/shipments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ orderId: 'ord_1', shipperId: 'shp_1' }),
    });

    expect(res.status).toBe(201);
    const statusCall = broadcastSpy.mock.calls.find(([event]) => event === 'order.status_changed');
    expect(statusCall).toBeDefined();
    const payload = statusCall?.[1] as Record<string, unknown>;
    expect(payload.changedBy).toBe('usr_admin_1');
    expect(payload.changedByName).toBe('Store Administrator');
    expect(payload.changedByEmail).toBe('admin@store.vn');
  });
});
