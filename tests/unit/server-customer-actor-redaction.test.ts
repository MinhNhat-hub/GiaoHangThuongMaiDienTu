import http from 'node:http';
import { EventEmitter } from 'node:events';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { sseManager } from '@/server/events';
import { closeServer, startServer } from '@/server/index';
import { defaultStorage } from '@/server/storage';
import type { StatusHistoryEntry, UserProfile } from '@/types/api';

let server: http.Server;
let baseUrl: string;

async function loginAs(email: string, password: string): Promise<string> {
  const res = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  expect(res.status).toBe(200);
  const json = await res.json();
  return json.data.token as string;
}

function createMockSseResponse() {
  const emitter = new EventEmitter();
  const chunks: string[] = [];
  const res = Object.assign(emitter, {
    writableEnded: false,
    write(chunk: string) {
      chunks.push(chunk);
      return true;
    },
    end() {
      this.writableEnded = true;
    },
  });
  return { res: res as unknown as http.ServerResponse, chunks };
}

describe('Customer order history and SSE actor redaction', () => {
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
    sseManager.closeAll();
  });

  // SRS: FR-27
  it('omits actor fields from order history for Customer on GET /orders and GET /orders/:id while keeping them for Admin', async () => {
    const customerToken = await loginAs('cust@example.com', 'Password123!');
    const adminToken = await loginAs('admin@store.vn', 'Password123!');

    const custDetailRes = await fetch(`${baseUrl}/orders/ord_2`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    expect(custDetailRes.status).toBe(200);
    const custDetailJson = await custDetailRes.json();
    const custHistory = custDetailJson.data.history as StatusHistoryEntry[];
    expect(custHistory.length).toBeGreaterThanOrEqual(2);
    for (const entry of custHistory) {
      expect(entry.newStatus).toBeDefined();
      expect(entry.changedAt).toBeDefined();
      expect(entry.changedBy).toBeUndefined();
      expect(entry.changedByName).toBeUndefined();
      expect(entry.changedByEmail).toBeUndefined();
    }

    const custListRes = await fetch(`${baseUrl}/orders?all=true`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    expect(custListRes.status).toBe(200);
    const custListJson = await custListRes.json();
    const listedOrd2 = custListJson.data.find((o: { id: string }) => o.id === 'ord_2');
    expect(listedOrd2).toBeDefined();
    for (const entry of listedOrd2.history as StatusHistoryEntry[]) {
      expect(entry.changedBy).toBeUndefined();
      expect(entry.changedByName).toBeUndefined();
      expect(entry.changedByEmail).toBeUndefined();
    }

    const adminDetailRes = await fetch(`${baseUrl}/orders/ord_2`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(adminDetailRes.status).toBe(200);
    const adminDetailJson = await adminDetailRes.json();
    const adminHistory = adminDetailJson.data.history as StatusHistoryEntry[];
    const assignedEntry = adminHistory.find((e) => e.newStatus === 'WAITING_PICKUP');
    expect(assignedEntry).toBeDefined();
    expect(assignedEntry?.changedBy).toBe('usr_admin_1');
    expect(assignedEntry?.changedByName).toBe('Store Administrator');

    const assignRes = await fetch(`${baseUrl}/shipments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ orderId: 'ord_1', shipperId: 'shp_1' }),
    });
    expect(assignRes.status).toBe(201);

    const custOrd1Res = await fetch(`${baseUrl}/orders/ord_1`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    expect(custOrd1Res.status).toBe(200);
    const custOrd1Json = await custOrd1Res.json();
    for (const entry of custOrd1Json.data.history as StatusHistoryEntry[]) {
      expect(entry.changedBy).toBeUndefined();
      expect(entry.changedByName).toBeUndefined();
      expect(entry.changedByEmail).toBeUndefined();
    }

    const trackingNumber = custOrd1Json.data.shipment?.trackingNumber as string;
    expect(trackingNumber).toBeTruthy();
    const custTrackRes = await fetch(`${baseUrl}/shipments/track/${trackingNumber}`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    expect(custTrackRes.status).toBe(200);
    const custTrackJson = await custTrackRes.json();
    expect((custTrackJson.data.history as StatusHistoryEntry[]).length).toBeGreaterThanOrEqual(2);
    for (const entry of custTrackJson.data.history as StatusHistoryEntry[]) {
      expect(entry.changedBy).toBeUndefined();
      expect(entry.changedByName).toBeUndefined();
      expect(entry.changedByEmail).toBeUndefined();
    }

    const adminOrd1Res = await fetch(`${baseUrl}/orders/ord_1`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(adminOrd1Res.status).toBe(200);
    const adminOrd1Json = await adminOrd1Res.json();
    const ord1Assigned = (adminOrd1Json.data.history as StatusHistoryEntry[]).find(
      (e) => e.newStatus === 'WAITING_PICKUP'
    );
    expect(ord1Assigned?.changedByName).toBe('Store Administrator');
    expect(ord1Assigned?.changedByEmail).toBe('admin@store.vn');
  });

  // SRS: FR-27
  it('omits actor fields from POST /orders response for Customer while retaining them in storage', async () => {
    const customerToken = await loginAs('cust@example.com', 'Password123!');
    const res = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({
        recipientName: 'Nguyen Van Nhan',
        recipientPhone: '0912345678',
        deliveryAddress: '123 Le Loi, Quan 1',
        items: [{ productId: 'prd_1', quantity: 1 }],
      }),
    });
    expect(res.status).toBe(201);
    const json = await res.json();
    const history = json.data.history as StatusHistoryEntry[];
    expect(history).toHaveLength(1);
    expect(history[0].changedBy).toBeUndefined();
    expect(history[0].changedByName).toBeUndefined();
    expect(history[0].changedByEmail).toBeUndefined();

    const storedOrder = defaultStorage.findOrderById(json.data.id);
    expect(storedOrder?.history?.[0].changedByEmail).toBe('cust@example.com');
  });

  // SRS: FR-27, RT-1
  it('omits actor fields from order.status_changed SSE events sent to Customer while preserving them for Admin', () => {
    const customerUser: UserProfile = {
      id: 'usr_cust_1',
      email: 'cust@example.com',
      fullName: 'Le Thi Khach',
      role: 'Customer',
    };
    const adminUser: UserProfile = {
      id: 'usr_admin_1',
      email: 'admin@store.vn',
      fullName: 'Store Administrator',
      role: 'Admin',
    };

    const customerStream = createMockSseResponse();
    const adminStream = createMockSseResponse();
    sseManager.addClient(customerStream.res, customerUser);
    sseManager.addClient(adminStream.res, adminUser);

    sseManager.broadcast(
      'order.status_changed',
      {
        orderId: 'ord_2',
        orderCode: 'ORD-20261120-0002',
        oldStatus: 'WAITING_PICKUP',
        newStatus: 'DELIVERING',
        changedAt: '2026-12-25T10:00:00Z',
        changedBy: 'shp_1',
        changedByName: 'Nguyen Van Shipper',
        changedByEmail: 'shipper@store.vn',
      },
      { targetUserId: customerUser.id }
    );

    const customerEventChunk = customerStream.chunks.find((c) =>
      c.includes('event: order.status_changed')
    );
    const adminEventChunk = adminStream.chunks.find((c) =>
      c.includes('event: order.status_changed')
    );
    expect(customerEventChunk).toBeDefined();
    expect(adminEventChunk).toBeDefined();

    const customerPayload = JSON.parse(
      customerEventChunk!.split('data: ')[1].trim()
    ) as Record<string, unknown>;
    const adminPayload = JSON.parse(
      adminEventChunk!.split('data: ')[1].trim()
    ) as Record<string, unknown>;

    expect(customerPayload.newStatus).toBe('DELIVERING');
    expect(customerPayload.changedAt).toBe('2026-12-25T10:00:00Z');
    expect(customerPayload.changedBy).toBeUndefined();
    expect(customerPayload.changedByName).toBeUndefined();
    expect(customerPayload.changedByEmail).toBeUndefined();

    expect(adminPayload.changedBy).toBe('shp_1');
    expect(adminPayload.changedByName).toBe('Nguyen Van Shipper');
    expect(adminPayload.changedByEmail).toBe('shipper@store.vn');
  });
});
