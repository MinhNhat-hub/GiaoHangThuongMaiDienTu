import http from 'node:http';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { sseManager } from '@/server/events';
import { createHttpServer } from '@/server/index';
import { createSession } from '@/server/router';
import { defaultStorage } from '@/server/storage';

describe('order change events from delivery and return requests', () => {
  let server: http.Server;
  let baseUrl: string;

  beforeAll(async () => {
    server = createHttpServer();
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address() as { port: number };
    baseUrl = `http://127.0.0.1:${address.port}/api/v1`;
  });

  afterAll(async () => {
    sseManager.closeAll();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  beforeEach(() => defaultStorage.reset());
  afterEach(() => vi.restoreAllMocks());

  async function send(path: string, actorId: string, method: string, body: unknown) {
    const actor = defaultStorage.findUserById(actorId)!;
    return fetch(`${baseUrl}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${createSession(actor)}` },
      body: JSON.stringify(body),
    });
  }

  // SRS: FR-43, RT-1, RT-2 (T5, T9, T10)
  it.each([
    ['FAILED_DELIVERY', 'FAILED_DELIVERY', 'shp_1'],
    ['DAMAGED', 'DAMAGED', 'shp_1'],
    ['LOST', 'LOST', 'shp_1'],
    ['LOST', 'LOST', 'usr_admin_1'],
  ])('publishes %s as %s when reported by %s', async (issueType, newStatus, actorId) => {
    const broadcast = vi.spyOn(sseManager, 'broadcast');
    const response = await send('/issues', actorId, 'POST', { orderId: 'ord_3', issueType });
    expect(response.status).toBe(201);
    const actor = defaultStorage.findUserById(actorId)!;
    const order = defaultStorage.findOrderById('ord_3')!;
    expect(broadcast).toHaveBeenCalledWith('order.status_changed', expect.objectContaining({
      orderId: order.id,
      oldStatus: 'DELIVERING',
      newStatus,
      changedBy: actorId,
      changedByName: actor.fullName,
      changedByEmail: actor.email,
      changedAt: order.history!.at(-1)!.changedAt,
      notes: order.history!.at(-1)!.notes,
    }), order.customerId);
    expect(broadcast).toHaveBeenCalledWith('issue.reported', expect.any(Object), { adminOnly: true });
    expect(broadcast.mock.calls.filter(([event]) => event === 'order.status_changed')).toHaveLength(1);
  });

  // SRS: FR-38, BR-05, RT-1, RT-2 (T11, T12)
  it.each([
    ['DAMAGED_OR_DEFECTIVE', 'DAMAGED'],
    ['ITEM_NOT_RECEIVED', 'LOST'],
  ])('publishes the order change when a %s return is accepted', async (reason, newStatus) => {
    const request = defaultStorage.findReturnById('ret_1')!;
    request.reason = reason as typeof request.reason;
    const broadcast = vi.spyOn(sseManager, 'broadcast');
    const response = await send('/returns/ret_1/review', 'usr_admin_1', 'PATCH', { action: 'APPROVE' });
    expect(response.status).toBe(200);
    const order = defaultStorage.findOrderById(request.orderId)!;
    expect(broadcast).toHaveBeenCalledWith('order.status_changed', expect.objectContaining({
      orderId: order.id,
      oldStatus: 'DELIVERED',
      newStatus,
      changedBy: 'usr_admin_1',
      changedByName: 'Store Administrator',
      changedByEmail: 'admin@store.vn',
      changedAt: order.history!.at(-1)!.changedAt,
      notes: order.history!.at(-1)!.notes,
    }), request.customerId);
    expect(broadcast).toHaveBeenCalledWith('return.status_changed', expect.objectContaining({
      requestId: request.id,
      newStatus: 'ACCEPTED',
    }), request.customerId);
    expect(broadcast.mock.calls.filter(([event]) => event === 'order.status_changed')).toHaveLength(1);
  });

  // SRS: FR-36, FR-37, BR-05 (R2, R3)
  it.each(['APPROVE', 'REJECT'])('does not publish an order change for an unchanged order on %s', async (action) => {
    const request = defaultStorage.findReturnById('ret_1')!;
    request.reason = 'OTHER';
    const broadcast = vi.spyOn(sseManager, 'broadcast');
    const response = await send('/returns/ret_1/review', 'usr_admin_1', 'PATCH', {
      action,
      rejectionReason: 'Return declined',
    });
    expect(response.status).toBe(200);
    expect(defaultStorage.findOrderById(request.orderId)!.status).toBe('DELIVERED');
    expect(broadcast.mock.calls.filter(([event]) => event === 'order.status_changed')).toHaveLength(0);
    expect(broadcast).toHaveBeenCalledWith('return.status_changed', expect.any(Object), request.customerId);
  });

  // SRS: SEC-8
  it('does not publish events when an issue is rejected', async () => {
    const broadcast = vi.spyOn(sseManager, 'broadcast');
    const response = await send('/issues', 'shp_2', 'POST', { orderId: 'ord_3', issueType: 'LOST' });
    expect(response.status).toBe(403);
    expect(broadcast).not.toHaveBeenCalled();
  });
});
