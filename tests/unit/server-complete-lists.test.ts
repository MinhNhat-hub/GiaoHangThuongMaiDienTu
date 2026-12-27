import http from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeServer, startServer } from '@/server/index';
import { defaultStorage } from '@/server/storage';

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

describe('Complete list queries for orders and delivery issues', () => {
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

  // SRS: FR-25, FR-29
  it('test_returns_all_orders_beyond_default_page_when_all_flag_is_true_and_keeps_pagination_when_explicit', async () => {
    const adminToken = await loginAs('admin@store.vn', 'Password123!');
    const customerToken = await loginAs('cust@example.com', 'Password123!');

    for (let i = 0; i < 25; i += 1) {
      const created = await fetch(`${baseUrl}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          recipientName: `Customer Order ${i + 1}`,
          recipientPhone: '0912345678',
          deliveryAddress: `Address ${i + 1}`,
          items: [{ productId: 'prod_1', quantity: 1 }],
        }),
      });
      expect(created.status).toBe(201);
    }

    const defaultAdminRes = await fetch(`${baseUrl}/orders`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(defaultAdminRes.status).toBe(200);
    const defaultAdminOrders = (await defaultAdminRes.json()).data as Array<{ id: string }>;
    expect(defaultAdminOrders).toHaveLength(20);

    const allAdminRes = await fetch(`${baseUrl}/orders?all=true`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(allAdminRes.status).toBe(200);
    const allAdminOrders = (await allAdminRes.json()).data as Array<{ id: string }>;
    expect(allAdminOrders.length).toBeGreaterThan(25);

    const explicitLimitRes = await fetch(`${baseUrl}/orders?all=true&limit=5`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(explicitLimitRes.status).toBe(200);
    const explicitLimitOrders = (await explicitLimitRes.json()).data as Array<{ id: string }>;
    expect(explicitLimitOrders).toHaveLength(5);

    const allCustomerRes = await fetch(`${baseUrl}/orders?all=true`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    expect(allCustomerRes.status).toBe(200);
    const allCustomerOrders = (await allCustomerRes.json()).data as Array<{ customerId: string }>;
    expect(allCustomerOrders.length).toBeGreaterThanOrEqual(25);
    expect(allCustomerOrders.every((order) => order.customerId === 'usr_customer_1')).toBe(true);
  });

  // SRS: FR-44
  it('test_returns_all_issues_beyond_default_page_when_all_flag_is_true_and_keeps_pagination_when_explicit', async () => {
    const adminToken = await loginAs('admin@store.vn', 'Password123!');
    const shipperToken = await loginAs('shipper@store.vn', 'Password123!');
    const customerToken = await loginAs('cust@example.com', 'Password123!');

    for (let i = 0; i < 12; i += 1) {
      const orderRes = await fetch(`${baseUrl}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          recipientName: `Issue Order ${i + 1}`,
          recipientPhone: '0912345678',
          deliveryAddress: `Issue Street ${i + 1}`,
          items: [{ productId: 'prod_1', quantity: 1 }],
        }),
      });
      const orderId = (await orderRes.json()).data.id as string;

      await fetch(`${baseUrl}/shipments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ orderId, shipperId: 'shp_1' }),
      });

      const orderDetail = defaultStorage.findOrderById(orderId)!;
      await fetch(`${baseUrl}/shipments/${orderDetail.shipment!.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${shipperToken}`,
        },
        body: JSON.stringify({ action: 'START_DELIVERY' }),
      });

      const issueRes = await fetch(`${baseUrl}/issues`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${shipperToken}`,
        },
        body: JSON.stringify({
          orderId,
          issueType: 'FAILED_DELIVERY',
          notes: `Simulated failure ${i + 1}`,
        }),
      });
      expect(issueRes.status).toBe(201);
    }

    const defaultIssuesRes = await fetch(`${baseUrl}/issues`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(defaultIssuesRes.status).toBe(200);
    const defaultIssues = (await defaultIssuesRes.json()).data as Array<{ id: string }>;
    expect(defaultIssues).toHaveLength(10);

    const allIssuesRes = await fetch(`${baseUrl}/issues?all=true`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(allIssuesRes.status).toBe(200);
    const allIssues = (await allIssuesRes.json()).data as Array<{ id: string }>;
    expect(allIssues.length).toBeGreaterThanOrEqual(12);

    const explicitPageRes = await fetch(`${baseUrl}/issues?all=true&page=1&limit=4`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(explicitPageRes.status).toBe(200);
    const explicitPageIssues = (await explicitPageRes.json()).data as Array<{ id: string }>;
    expect(explicitPageIssues).toHaveLength(4);
  });
});
