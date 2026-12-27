import type http from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { closeServer, createHttpServer } from '@/server/index';
import { createSession } from '@/server/router';
import { defaultStorage } from '@/server/storage';
import type { Order, UserProfile } from '@/types/api';
import { Scenario, VALID_RECIPIENT } from './helpers';

const NEW_ORDER = { ...VALID_RECIPIENT, items: [{ productId: 'prod_1', quantity: 1 }] };

describe('Function20 RolePermission', () => {
  let server: http.Server;
  let baseUrl: string;
  let scenario: Scenario;
  let otherCustomer: UserProfile;
  let otherShipper: UserProfile;

  beforeAll(async () => {
    server = createHttpServer();
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/v1`;
  });

  afterAll(async () => {
    await closeServer(server);
  });

  beforeEach(() => {
    scenario = new Scenario(defaultStorage);
    otherCustomer = defaultStorage.findUserByEmail('cust2@example.com')!;
    otherShipper = defaultStorage.findUserByEmail('shipper2@store.vn')!;
  });

  // Sends a request as the given signed-in user.
  function send(user: UserProfile, method: string, path: string, body?: unknown): Promise<Response> {
    return fetch(`${baseUrl}${path}`, {
      method,
      headers: { Authorization: `Bearer ${createSession(user)}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  }

  // Asks for the return of the order as the given customer.
  function requestReturn(user: UserProfile, orderId: string): Promise<Response> {
    return send(user, 'POST', '/returns', { orderId, reason: 'DAMAGED_OR_DEFECTIVE' });
  }

  // Creates the shipment of a new order as the given user.
  function assignShipper(user: UserProfile, orderId: string): Promise<Response> {
    return send(user, 'POST', '/shipments', { orderId, shipperId: scenario.shipper.id });
  }

  // Records the result of the issue as the given user.
  function resolveIssue(user: UserProfile, issueId: string): Promise<Response> {
    return send(user, 'PATCH', `/issues/${issueId}/resolve`, { resolutionNotes: 'Đã xử lý' });
  }

  // SRS: SEC-2
  it('UTCID01: a customer creates an order in their own name', async () => {
    const response = await send(scenario.customer, 'POST', '/orders', NEW_ORDER);
    expect(response.status).toBe(201);
    expect(((await response.json()) as { data: Order }).data.customerId).toBe(scenario.customer.id);
  });

  // SRS: SEC-2
  it('UTCID02: a customer cannot create an order in the name of another customer', async () => {
    const before = defaultStorage.listOrders({ customerId: otherCustomer.id }).total;
    const response = await send(scenario.customer, 'POST', '/orders', { ...NEW_ORDER, customerId: otherCustomer.id });
    expect(response.status).toBe(201);
    expect(((await response.json()) as { data: Order }).data.customerId).toBe(scenario.customer.id);
    expect(defaultStorage.listOrders({ customerId: otherCustomer.id }).total).toBe(before);
  });

  // SRS: SEC-3
  it('UTCID03: a customer requests a return for their own order', async () => {
    const response = await requestReturn(scenario.customer, scenario.delivered().id);
    expect(response.status).toBe(201);
  });

  // SRS: SEC-3
  it('UTCID04: a customer cannot request a return for the order of another customer', async () => {
    const order = scenario.delivered();
    const response = await requestReturn(otherCustomer, order.id);
    expect(response.status).toBe(400);
    expect(((await response.json()) as { error: { message: string } }).error.message).toContain('không có quyền');
    expect(defaultStorage.listReturns().filter((request) => request.orderId === order.id)).toHaveLength(0);
  });

  // SRS: SEC-4
  it('UTCID05: a shipper views an order assigned to them', async () => {
    const response = await send(scenario.shipper, 'GET', `/orders/${scenario.waitingPickup().id}`);
    expect(response.status).toBe(200);
  });

  // SRS: SEC-4
  it('UTCID06: a shipper cannot view an order assigned to another shipper', async () => {
    const response = await send(otherShipper, 'GET', `/orders/${scenario.waitingPickup().id}`);
    expect(response.status).toBe(403);
  });

  // SRS: SEC-5
  it('UTCID07: an admin creates a shipment and assigns a shipper', async () => {
    const response = await assignShipper(scenario.admin, scenario.pending().id);
    expect(response.status).toBe(201);
  });

  // SRS: SEC-5
  it('UTCID08: a shipper cannot create a shipment', async () => {
    const order = scenario.pending();
    expect((await assignShipper(scenario.shipper, order.id)).status).toBe(403);
    expect(scenario.status(order.id)).toBe('PENDING_CONFIRMATION');
  });

  // SRS: SEC-6
  it('UTCID09: an admin approves, rejects and completes return requests', async () => {
    const accepted = scenario.requestReturn(scenario.delivered().id);
    const rejected = scenario.requestReturn(scenario.delivered().id);
    const approve = await send(scenario.admin, 'PATCH', `/returns/${accepted.id}/review`, { action: 'APPROVE' });
    const reject = await send(scenario.admin, 'PATCH', `/returns/${rejected.id}/review`, {
      action: 'REJECT',
      rejectionReason: 'Không đủ điều kiện',
    });
    const complete = await send(scenario.admin, 'PATCH', `/returns/${accepted.id}/complete`, {});
    expect([approve.status, reject.status, complete.status]).toEqual([200, 200, 200]);
  });

  // SRS: SEC-6
  it('UTCID10: a customer cannot review a return request', async () => {
    const request = scenario.requestReturn(scenario.delivered().id);
    const response = await send(scenario.customer, 'PATCH', `/returns/${request.id}/review`, { action: 'APPROVE' });
    expect(response.status).toBe(403);
    expect(defaultStorage.findReturnById(request.id)!.status).toBe('PENDING_APPROVAL');
  });

  // SRS: SEC-7
  it('UTCID11: an admin resolves an issue', async () => {
    const issueId = scenario.report(scenario.delivering().id, 'DAMAGED');
    expect((await resolveIssue(scenario.admin, issueId)).status).toBe(200);
  });

  // SRS: SEC-7
  it('UTCID12: a shipper cannot resolve an issue', async () => {
    const issueId = scenario.report(scenario.delivering().id, 'DAMAGED');
    expect((await resolveIssue(scenario.shipper, issueId)).status).toBe(403);
    expect(defaultStorage.findIssueById(issueId)!.resolved).toBe(false);
  });

  // SRS: SEC-8
  it('UTCID13: a shipper updates the status and reports an issue of an order assigned to them', async () => {
    const order = scenario.waitingPickup();
    const start = await send(scenario.shipper, 'PATCH', `/shipments/${order.id}/status`, { action: 'START_DELIVERY' });
    const report = await send(scenario.shipper, 'POST', '/issues', {
      orderId: order.id,
      issueType: 'DAMAGED',
      notes: 'Lab 3',
    });
    expect([start.status, report.status]).toEqual([200, 201]);
  });

  // SRS: SEC-8
  it('UTCID14: a shipper cannot update or report an issue of an order assigned to another shipper', async () => {
    const order = scenario.delivering();
    const update = await send(otherShipper, 'PATCH', `/shipments/${order.id}/status`, { action: 'CONFIRM_DELIVERED' });
    const report = await send(otherShipper, 'POST', '/issues', {
      orderId: order.id,
      issueType: 'DAMAGED',
      notes: 'Lab 3',
    });
    expect([update.status, report.status]).toEqual([403, 403]);
    expect(scenario.status(order.id)).toBe('DELIVERING');
  });
});
