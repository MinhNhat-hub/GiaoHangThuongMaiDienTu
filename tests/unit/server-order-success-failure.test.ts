import http from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { closeServer, startServer } from '@/server/index';
import { sseManager } from '@/server/events';
import { resolveFailurePointFromHeader, StorageError } from '@/server/failureInjection';
import { AppStorage, defaultStorage } from '@/server/storage';
import type { UserProfile } from '@/types/api';

let server: http.Server;
let baseUrl: string;

const customerActor: UserProfile = {
  id: 'usr_customer_1',
  email: 'cust@example.com',
  fullName: 'Le Thi Khach',
  role: 'Customer',
};

async function loginAs(email: string, password: string): Promise<string> {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const json = await res.json();
  return json.data.token as string;
}

describe('Order creation rollback on post-store success notification failure', () => {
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

  // SRS: none, technical test
  it('test_resolves_order_success_failure_point_from_header', () => {
    expect(resolveFailurePointFromHeader('ORDER_SUCCESS')).toBe('ORDER_SUCCESS');
    expect(resolveFailurePointFromHeader('order-success')).toBe('ORDER_SUCCESS');
  });

  // SRS: FR-13, 1.0.E2
  it('test_rolls_back_order_and_history_in_storage_when_order_success_fails', () => {
    const storage = new AppStorage();
    const initialCount = storage.listOrders({ limit: 200 }).total;

    expect(() =>
      storage.createOrder(
        {
          recipientName: 'Rollback Check',
          recipientPhone: '0912345678',
          deliveryAddress: '123 Le Loi, Q1',
          items: [{ productId: 'prod_1', quantity: 1 }],
        },
        customerActor,
        'ORDER_SUCCESS'
      )
    ).toThrow(StorageError);

    expect(storage.listOrders({ limit: 200 }).total).toBe(initialCount);
  });

  // SRS: FR-13, FR-14, 1.0.E2
  it('test_http_order_creation_rolls_back_and_emits_no_sse_when_order_success_fails', async () => {
    const broadcastSpy = vi.spyOn(sseManager, 'broadcast');
    const customerToken = await loginAs('cust@example.com', 'Password123!');
    const beforeCount = defaultStorage.listOrders({ limit: 200 }).total;

    const res = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
        'X-Simulate-Failure': 'ORDER_SUCCESS',
      },
      body: JSON.stringify({
        recipientName: 'HTTP Rollback Check',
        recipientPhone: '0912345678',
        deliveryAddress: '123 Le Loi, Q1',
        items: [{ productId: 'prod_1', quantity: 1 }],
      }),
    });

    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.error.code).toBe('ORDER_STORAGE_FAILED');
    expect(defaultStorage.listOrders({ limit: 200 }).total).toBe(beforeCount);
    expect(broadcastSpy).not.toHaveBeenCalled();
  });
});
