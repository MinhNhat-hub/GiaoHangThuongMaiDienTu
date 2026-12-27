import http from 'node:http';
import { EventEmitter } from 'node:events';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { sseManager } from '@/server/events';
import { closeServer, startServer } from '@/server/index';
import { defaultStorage } from '@/server/storage';
import type { UserProfile } from '@/types/api';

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

describe('Customer shipment shipperEmail redaction across HTTP and SSE', () => {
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

  // SRS: FR-28
  it('omits shipment.shipperEmail for Customer on GET /orders, GET /orders/:id, and GET /shipments/track/:code while keeping it for Admin and storage', async () => {
    const customerToken = await loginAs('cust@example.com', 'Password123!');
    const adminToken = await loginAs('admin@store.vn', 'Password123!');

    const assignRes = await fetch(`${baseUrl}/shipments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ orderId: 'ord_1', shipperId: 'shp_1' }),
    });
    expect(assignRes.status).toBe(201);

    const custDetailRes = await fetch(`${baseUrl}/orders/ord_1`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    expect(custDetailRes.status).toBe(200);
    const custDetailJson = await custDetailRes.json();
    expect(custDetailJson.data.shipment.shipperName).toBe('Nguyen Van Shipper');
    expect(custDetailJson.data.shipment.shipperEmail).toBeUndefined();

    const custListRes = await fetch(`${baseUrl}/orders?all=true`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    expect(custListRes.status).toBe(200);
    const custListJson = await custListRes.json();
    const listedOrd1 = custListJson.data.find((o: { id: string }) => o.id === 'ord_1');
    expect(listedOrd1.shipment.shipperName).toBe('Nguyen Van Shipper');
    expect(listedOrd1.shipment.shipperEmail).toBeUndefined();

    const trackingNumber = custDetailJson.data.shipment.trackingNumber as string;
    const custTrackRes = await fetch(`${baseUrl}/shipments/track/${trackingNumber}`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    expect(custTrackRes.status).toBe(200);
    const custTrackJson = await custTrackRes.json();
    expect(custTrackJson.data.shipment.shipperName).toBe('Nguyen Van Shipper');
    expect(custTrackJson.data.shipment.shipperEmail).toBeUndefined();

    const adminDetailRes = await fetch(`${baseUrl}/orders/ord_1`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(adminDetailRes.status).toBe(200);
    const adminDetailJson = await adminDetailRes.json();
    expect(adminDetailJson.data.shipment.shipperName).toBe('Nguyen Van Shipper');
    expect(adminDetailJson.data.shipment.shipperEmail).toBe('shipper@store.vn');
    expect(defaultStorage.findOrderById('ord_1')?.shipment?.shipperEmail).toBe('shipper@store.vn');
  });

  // SRS: FR-28, RT-1
  it('omits shipment.shipperEmail from order.status_changed SSE events sent to Customer while preserving it for Admin', () => {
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
        orderId: 'ord_1',
        orderCode: 'ORD-20261120-0001',
        oldStatus: 'PENDING_CONFIRMATION',
        newStatus: 'WAITING_PICKUP',
        changedAt: '2026-12-26T10:00:00Z',
        changedBy: 'usr_admin_1',
        changedByName: 'Store Administrator',
        changedByEmail: 'admin@store.vn',
        shipment: {
          id: 'shp_1',
          trackingNumber: 'TRK-20261226-0001',
          shipperId: 'shp_1',
          shipperName: 'Nguyen Van Shipper',
          shipperEmail: 'shipper@store.vn',
          assignedAt: '2026-12-26T10:00:00Z',
          failedAttempts: 0,
        },
      },
      { targetUserId: customerUser.id }
    );

    const customerChunk = customerStream.chunks.find((c) =>
      c.includes('event: order.status_changed')
    );
    const adminChunk = adminStream.chunks.find((c) => c.includes('event: order.status_changed'));
    expect(customerChunk).toBeDefined();
    expect(adminChunk).toBeDefined();

    const customerPayload = JSON.parse(customerChunk!.split('data: ')[1].trim());
    const adminPayload = JSON.parse(adminChunk!.split('data: ')[1].trim());

    expect(customerPayload.shipment.shipperName).toBe('Nguyen Van Shipper');
    expect(customerPayload.shipment.shipperEmail).toBeUndefined();
    expect(adminPayload.shipment.shipperName).toBe('Nguyen Van Shipper');
    expect(adminPayload.shipment.shipperEmail).toBe('shipper@store.vn');
  });
});
