import http from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { closeServer, startServer } from '@/server/index';
import { sseManager } from '@/server/events';
import { StorageError } from '@/server/failureInjection';
import { AppStorage, defaultStorage, ForbiddenError, ShipmentTransitionError } from '@/server/storage';
import type { UserProfile } from '@/types/api';

let server: http.Server;
let baseUrl: string;

const adminActor: UserProfile = {
  id: 'usr_admin_1',
  email: 'admin@store.vn',
  fullName: 'Store Administrator',
  role: 'Admin',
};

const shipperActor: UserProfile = {
  id: 'shp_1',
  email: 'shipper@store.vn',
  fullName: 'Nguyen Van Shipper',
  role: 'Shipper',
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

describe('Return shipment transitions in storage and HTTP routes', () => {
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

  // SRS: FR-24, FR-45, BR-06 (T7)
  it('test_transitions_failed_delivery_to_returning_via_shipment_id_and_aliases', () => {
    const aliases = ['shp_sum_8', 'ord_8', 'ORD-20261120-0008', 'TRK-20261120-0008'];

    for (const identifier of aliases) {
      const storage = new AppStorage();
      const before = storage.findOrderById('ord_8')!;
      const initialHistoryLength = (before.history ?? []).length;

      const updated = storage.returnShipment(identifier, adminActor);
      const updatedHistory = updated.history ?? [];

      expect(updated.status).toBe('RETURNING');
      expect(updatedHistory).toHaveLength(initialHistoryLength + 1);
      const latest = updatedHistory[updatedHistory.length - 1];
      expect(latest.oldStatus).toBe('FAILED_DELIVERY');
      expect(latest.newStatus).toBe('RETURNING');
      expect(latest.changedBy).toBe(adminActor.id);
      expect(latest.changedByEmail).toBe(adminActor.email);
    }
  });

  // SRS: FR-24, FR-46 (T8)
  it('test_confirms_returned_shipment_via_shipment_id_and_aliases', () => {
    const aliases = ['shp_sum_9', 'ord_9', 'ORD-20261120-0009', 'TRK-20261120-0009'];

    for (const identifier of aliases) {
      const storage = new AppStorage();
      const before = storage.findOrderById('ord_9')!;
      const initialHistoryLength = (before.history ?? []).length;

      const updated = storage.confirmReturnedShipment(identifier, adminActor);
      const updatedHistory = updated.history ?? [];

      expect(updated.status).toBe('RETURNED_TO_SELLER');
      expect(updatedHistory).toHaveLength(initialHistoryLength + 1);
      const latest = updatedHistory[updatedHistory.length - 1];
      expect(latest.oldStatus).toBe('RETURNING');
      expect(latest.newStatus).toBe('RETURNED_TO_SELLER');
      expect(latest.changedBy).toBe(adminActor.id);
      expect(latest.changedByEmail).toBe(adminActor.email);
    }
  });

  // SRS: FR-23, FR-45, SEC-7, BR-06, 7.0.E1
  it('test_rejects_storage_return_transitions_for_non_admin_unknown_threshold_and_invalid_state', () => {
    const storage = new AppStorage();

    expect(() => storage.returnShipment('shp_sum_8', shipperActor)).toThrow(ForbiddenError);
    expect(() => storage.confirmReturnedShipment('shp_sum_9', shipperActor)).toThrow(ForbiddenError);

    expect(() => storage.returnShipment('shp_unknown', adminActor)).toThrow(ShipmentTransitionError);
    expect(() => storage.returnShipment('ord_7', adminActor)).toThrow(ShipmentTransitionError);
    expect(() => storage.confirmReturnedShipment('ord_8', adminActor)).toThrow(ShipmentTransitionError);

    const beforeFailure = storage.findOrderById('ord_8')!;
    const snapshotStatus = beforeFailure.status;
    const snapshotUpdatedAt = beforeFailure.updatedAt;
    const snapshotHistoryCount = (beforeFailure.history ?? []).length;

    expect(() => storage.returnShipment('shp_sum_8', adminActor, 'DELIVERY_STORE')).toThrow(StorageError);
    const afterFailure = storage.findOrderById('ord_8')!;
    expect(afterFailure.status).toBe(snapshotStatus);
    expect(afterFailure.updatedAt).toBe(snapshotUpdatedAt);
    expect(afterFailure.history ?? []).toHaveLength(snapshotHistoryCount);
  });

  // SRS: FR-23, FR-24, FR-45, RT-1, RT-2 (T7)
  it('test_http_return_endpoint_transitions_records_history_emits_sse_and_blocks_duplicate', async () => {
    const broadcastSpy = vi.spyOn(sseManager, 'broadcast');
    const adminToken = await loginAs('admin@store.vn', 'Password123!');
    const before = defaultStorage.findOrderById('ord_8')!;
    const initialHistoryCount = (before.history ?? []).length;

    const firstRes = await fetch(`${baseUrl}/shipments/shp_sum_8/return`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(firstRes.status).toBe(200);
    const firstJson = await firstRes.json();
    expect(firstJson.data.status).toBe('RETURNING');

    const updated = defaultStorage.findOrderById('ord_8')!;
    const updatedHistory = updated.history ?? [];
    expect(updatedHistory).toHaveLength(initialHistoryCount + 1);
    const latest = updatedHistory[updatedHistory.length - 1];
    expect(latest.oldStatus).toBe('FAILED_DELIVERY');
    expect(latest.changedByEmail).toBe('admin@store.vn');

    const statusEvents = broadcastSpy.mock.calls.filter(([event]) => event === 'order.status_changed');
    expect(statusEvents).toHaveLength(1);
    const payload = statusEvents[0][1] as Record<string, unknown>;
    expect(payload.oldStatus).toBe('FAILED_DELIVERY');
    expect(payload.newStatus).toBe('RETURNING');
    expect(payload.notes).toBe(latest.notes);

    const duplicateRes = await fetch(`${baseUrl}/shipments/shp_sum_8/return`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(duplicateRes.status).toBe(409);
    expect(defaultStorage.findOrderById('ord_8')!.history).toHaveLength(initialHistoryCount + 1);
  });

  // SRS: FR-23, FR-24, FR-46, RT-1, RT-2 (T8)
  it('test_http_confirm_returned_endpoint_transitions_emits_sse_and_blocks_duplicate', async () => {
    const broadcastSpy = vi.spyOn(sseManager, 'broadcast');
    const adminToken = await loginAs('admin@store.vn', 'Password123!');
    const before = defaultStorage.findOrderById('ord_9')!;
    const initialHistoryCount = (before.history ?? []).length;

    const firstRes = await fetch(`${baseUrl}/shipments/shp_sum_9/confirm-returned`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(firstRes.status).toBe(200);
    const firstJson = await firstRes.json();
    expect(firstJson.data.status).toBe('RETURNED_TO_SELLER');

    const updated = defaultStorage.findOrderById('ord_9')!;
    const updatedHistory = updated.history ?? [];
    expect(updatedHistory).toHaveLength(initialHistoryCount + 1);
    const latest = updatedHistory[updatedHistory.length - 1];
    expect(latest.oldStatus).toBe('RETURNING');
    expect(latest.changedByEmail).toBe('admin@store.vn');

    const statusEvents = broadcastSpy.mock.calls.filter(([event]) => event === 'order.status_changed');
    expect(statusEvents).toHaveLength(1);
    const payload = statusEvents[0][1] as Record<string, unknown>;
    expect(payload.oldStatus).toBe('RETURNING');
    expect(payload.newStatus).toBe('RETURNED_TO_SELLER');
    expect(payload.notes).toBe(latest.notes);

    const duplicateRes = await fetch(`${baseUrl}/shipments/shp_sum_9/confirm-returned`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(duplicateRes.status).toBe(409);
    expect(defaultStorage.findOrderById('ord_9')!.history).toHaveLength(initialHistoryCount + 1);
  });

  // SRS: FR-23, FR-45, SEC-7, BR-06, 7.0.E1
  it('test_http_return_endpoints_enforce_role_threshold_unknown_id_and_storage_failure_rollback', async () => {
    const broadcastSpy = vi.spyOn(sseManager, 'broadcast');
    const adminToken = await loginAs('admin@store.vn', 'Password123!');
    const shipperToken = await loginAs('shipper@store.vn', 'Password123!');

    const forbiddenReturn = await fetch(`${baseUrl}/shipments/shp_sum_8/return`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${shipperToken}` },
    });
    expect(forbiddenReturn.status).toBe(403);

    const forbiddenConfirm = await fetch(`${baseUrl}/shipments/shp_sum_9/confirm-returned`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${shipperToken}` },
    });
    expect(forbiddenConfirm.status).toBe(403);

    const belowThreshold = await fetch(`${baseUrl}/shipments/ord_7/return`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(belowThreshold.status).toBe(409);
    expect((await belowThreshold.json()).error.code).toBe('RETURN_THRESHOLD_NOT_REACHED');

    const invalidConfirm = await fetch(`${baseUrl}/shipments/ord_8/confirm-returned`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(invalidConfirm.status).toBe(409);
    expect((await invalidConfirm.json()).error.code).toBe('INVALID_TRANSITION');

    const missingReturn = await fetch(`${baseUrl}/shipments/shp_missing/return`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(missingReturn.status).toBe(404);
    expect((await missingReturn.json()).error.code).toBe('ORDER_NOT_FOUND');

    const missingConfirm = await fetch(`${baseUrl}/shipments/shp_missing/confirm-returned`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(missingConfirm.status).toBe(404);
    expect((await missingConfirm.json()).error.code).toBe('ORDER_NOT_FOUND');

    const beforeOrder = defaultStorage.findOrderById('ord_8')!;
    const beforeUpdatedAt = beforeOrder.updatedAt;
    const beforeHistoryLen = (beforeOrder.history ?? []).length;

    const failedStoreReturn = await fetch(`${baseUrl}/shipments/shp_sum_8/return`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken}`,
        'X-Simulate-Failure': 'delivery-store',
      },
    });
    expect(failedStoreReturn.status).toBe(500);
    expect((await failedStoreReturn.json()).error.code).toBe('STORAGE_ERROR');
    expect(defaultStorage.findOrderById('ord_8')!.status).toBe('FAILED_DELIVERY');
    expect(defaultStorage.findOrderById('ord_8')!.updatedAt).toBe(beforeUpdatedAt);
    expect(defaultStorage.findOrderById('ord_8')!.history ?? []).toHaveLength(beforeHistoryLen);

    const beforeReturning = defaultStorage.findOrderById('ord_9')!;
    const beforeReturningUpdatedAt = beforeReturning.updatedAt;
    const beforeReturningHistoryLen = (beforeReturning.history ?? []).length;

    const failedStoreConfirm = await fetch(`${baseUrl}/shipments/shp_sum_9/confirm-returned`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken}`,
        'X-Simulate-Failure': 'delivery-store',
      },
    });
    expect(failedStoreConfirm.status).toBe(500);
    expect((await failedStoreConfirm.json()).error.code).toBe('STORAGE_ERROR');
    expect(defaultStorage.findOrderById('ord_9')!.status).toBe('RETURNING');
    expect(defaultStorage.findOrderById('ord_9')!.updatedAt).toBe(beforeReturningUpdatedAt);
    expect(defaultStorage.findOrderById('ord_9')!.history ?? []).toHaveLength(beforeReturningHistoryLen);

    const statusEvents = broadcastSpy.mock.calls.filter(([event]) => event === 'order.status_changed');
    expect(statusEvents).toHaveLength(0);
  });
});
