import http from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { sseManager } from '@/server/events';
import { closeServer, startServer } from '@/server/index';
import { defaultStorage } from '@/server/storage';

let server: http.Server;
let baseUrl: string;

async function registerCustomerToken(email: string): Promise<string> {
  const res = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      password: 'Password123',
      fullName: 'Nguyen Van Khach',
      phoneNumber: '0912345678',
    }),
  });
  expect(res.status).toBe(201);
  const json = await res.json();
  return json.data.token as string;
}

describe('Order creation HTTP response isolation from SSE broadcast errors', () => {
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

  // SRS: FR-10, FR-12
  it('returns 201 with exactly one saved order when order.created broadcast throws', async () => {
    const token = await registerCustomerToken('broadcast.fail.customer@example.com');
    const beforeCount = defaultStorage.listOrders().total;
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const broadcastSpy = vi.spyOn(sseManager, 'broadcast').mockImplementation(() => {
      throw new Error('Simulated SSE broadcast failure');
    });

    const res = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        recipientName: 'Tran Van Nhan',
        recipientPhone: '0912345678',
        deliveryAddress: '123 Le Loi, Quan 1',
        items: [{ productId: 'prd_1', quantity: 2 }],
      }),
    });

    const json = await res.json();
    expect(res.status).toBe(201);
    expect(json.success).toBe(true);
    expect(json.data.id).toBeDefined();
    expect(json.data.code).toBeDefined();
    expect(defaultStorage.listOrders().total).toBe(beforeCount + 1);
    expect(defaultStorage.findOrderById(json.data.id)).toBeDefined();
    expect(broadcastSpy).toHaveBeenCalledTimes(1);
    expect(broadcastSpy).toHaveBeenCalledWith(
      'order.created',
      expect.objectContaining({
        orderId: json.data.id,
        orderCode: json.data.code,
      }),
      { adminOnly: true }
    );
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  // SRS: FR-13, FR-14, 1.0.E2
  it('rolls back and returns 500 without broadcasting when storage fails before response', async () => {
    const token = await registerCustomerToken('storage.fail.customer@example.com');
    const beforeCount = defaultStorage.listOrders().total;
    const broadcastSpy = vi.spyOn(sseManager, 'broadcast');

    const res = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'X-Simulate-Failure': 'ORDER_STORE',
      },
      body: JSON.stringify({
        recipientName: 'Tran Van Nhan',
        recipientPhone: '0912345678',
        deliveryAddress: '123 Le Loi, Quan 1',
        items: [{ productId: 'prd_1', quantity: 1 }],
      }),
    });

    const json = await res.json();
    expect(res.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error.code).toBe('ORDER_STORAGE_FAILED');
    expect(defaultStorage.listOrders().total).toBe(beforeCount);
    expect(broadcastSpy).not.toHaveBeenCalled();
  });
});
