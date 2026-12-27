import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppStorage } from '@/server/storage';
import type { UserProfile } from '@/types/api';

describe('server shipment tracking uniqueness and return window', () => {
  let storage: AppStorage;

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

  const customerActor: UserProfile = {
    id: 'usr_cust_1',
    email: 'cust@example.com',
    fullName: 'Customer One',
    role: 'Customer',
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T08:00:00.000Z'));
    storage = new AppStorage();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // SRS: FR-16
  it('generates distinct tracking numbers and shipment ids for orders created in the same millisecond', () => {
    const first = storage.createOrder(
      {
        recipientName: 'Nguyen Van A',
        recipientPhone: '0912345678',
        deliveryAddress: '123 Le Loi, Q1',
        items: [{ productId: 'prod_1', quantity: 1 }],
      },
      customerActor
    );
    const second = storage.createOrder(
      {
        recipientName: 'Nguyen Van B',
        recipientPhone: '0912345679',
        deliveryAddress: '124 Le Loi, Q1',
        items: [{ productId: 'prod_1', quantity: 1 }],
      },
      customerActor
    );
    first.id = 'ord_alpha_1234';
    second.id = 'ord_beta_1234';

    const shippedFirst = storage.createShipment(first.id, shipperActor.id, adminActor);
    const shippedSecond = storage.createShipment(second.id, shipperActor.id, adminActor);

    expect(shippedFirst.shipment?.trackingNumber).toBeTruthy();
    expect(shippedSecond.shipment?.trackingNumber).toBeTruthy();
    expect(shippedFirst.shipment?.trackingNumber).not.toBe(shippedSecond.shipment?.trackingNumber);
    expect(shippedFirst.shipment?.id).not.toBe(shippedSecond.shipment?.id);
  });

  // SRS: FR-31, BR-03, 5.0.E2
  it('rejects a return request when delivered history is older than 15 days even if updatedAt is recent', () => {
    const order = storage.createOrder(
      {
        recipientName: 'Nguyen Van A',
        recipientPhone: '0912345678',
        deliveryAddress: '123 Le Loi, Q1',
        items: [{ productId: 'prod_1', quantity: 1 }],
      },
      customerActor
    );
    order.status = 'DELIVERED';
    order.history = [
      {
        id: 'hist_delivered_old',
        oldStatus: 'DELIVERING',
        newStatus: 'DELIVERED',
        changedBy: shipperActor.id,
        changedAt: '2026-12-01T08:00:00.000Z',
      },
    ];
    order.updatedAt = '2026-12-19T08:00:00.000Z';

    expect(() =>
      storage.submitReturn({ orderId: order.id, reason: 'DAMAGED_OR_DEFECTIVE' }, customerActor)
    ).toThrow(/15 ngày/);
  });

  // SRS: FR-31, BR-03
  it('accepts a return request when delivered history is within 15 days', () => {
    const order = storage.createOrder(
      {
        recipientName: 'Nguyen Van A',
        recipientPhone: '0912345678',
        deliveryAddress: '123 Le Loi, Q1',
        items: [{ productId: 'prod_1', quantity: 1 }],
      },
      customerActor
    );
    order.status = 'DELIVERED';
    order.history = [
      {
        id: 'hist_delivered_recent',
        oldStatus: 'DELIVERING',
        newStatus: 'DELIVERED',
        changedBy: shipperActor.id,
        changedAt: '2026-12-10T08:00:00.000Z',
      },
    ];
    order.updatedAt = '2026-12-10T08:00:00.000Z';

    const created = storage.submitReturn(
      { orderId: order.id, reason: 'DAMAGED_OR_DEFECTIVE' },
      customerActor
    );
    expect(created.status).toBe('PENDING_APPROVAL');
    expect(created.orderId).toBe(order.id);
  });

  // SRS: FR-31, BR-03
  it('rejects a return request when delivered timestamp is invalid or in the future', () => {
    const invalidOrder = storage.createOrder(
      {
        recipientName: 'Nguyen Van A',
        recipientPhone: '0912345678',
        deliveryAddress: '123 Le Loi, Q1',
        items: [{ productId: 'prod_1', quantity: 1 }],
      },
      customerActor
    );
    invalidOrder.status = 'DELIVERED';
    invalidOrder.history = [
      {
        id: 'hist_invalid',
        oldStatus: 'DELIVERING',
        newStatus: 'DELIVERED',
        changedBy: shipperActor.id,
        changedAt: 'not-a-date',
      },
    ];

    expect(() =>
      storage.submitReturn({ orderId: invalidOrder.id, reason: 'DAMAGED_OR_DEFECTIVE' }, customerActor)
    ).toThrow(/15 ngày/);

    const futureOrder = storage.createOrder(
      {
        recipientName: 'Nguyen Van B',
        recipientPhone: '0912345679',
        deliveryAddress: '124 Le Loi, Q1',
        items: [{ productId: 'prod_1', quantity: 1 }],
      },
      customerActor
    );
    futureOrder.status = 'DELIVERED';
    futureOrder.history = [
      {
        id: 'hist_future',
        oldStatus: 'DELIVERING',
        newStatus: 'DELIVERED',
        changedBy: shipperActor.id,
        changedAt: '2026-12-21T08:00:00.000Z',
      },
    ];

    expect(() =>
      storage.submitReturn({ orderId: futureOrder.id, reason: 'DAMAGED_OR_DEFECTIVE' }, customerActor)
    ).toThrow(/15 ngày/);
  });

  // SRS: FR-31, BR-03, 5.0.E2
  it('enforces the 15-day return window at minute precision', () => {
    vi.setSystemTime(new Date('2026-12-20T08:00:30.000Z'));
    const sameMinuteOrder = storage.createOrder(
      {
        recipientName: 'Nguyen Van A',
        recipientPhone: '0912345678',
        deliveryAddress: '123 Le Loi, Q1',
        items: [{ productId: 'prod_1', quantity: 1 }],
      },
      customerActor
    );
    sameMinuteOrder.status = 'DELIVERED';
    sameMinuteOrder.history = [
      {
        id: 'hist_exact_min',
        oldStatus: 'DELIVERING',
        newStatus: 'DELIVERED',
        changedBy: shipperActor.id,
        changedAt: '2026-12-05T08:00:00.000Z',
      },
    ];
    expect(
      storage.submitReturn({ orderId: sameMinuteOrder.id, reason: 'DAMAGED_OR_DEFECTIVE' }, customerActor).status
    ).toBe('PENDING_APPROVAL');

    vi.setSystemTime(new Date('2026-12-20T08:01:00.000Z'));
    const expiredOrder = storage.createOrder(
      {
        recipientName: 'Nguyen Van B',
        recipientPhone: '0912345679',
        deliveryAddress: '124 Le Loi, Q1',
        items: [{ productId: 'prod_1', quantity: 1 }],
      },
      customerActor
    );
    expiredOrder.status = 'DELIVERED';
    expiredOrder.history = [
      {
        id: 'hist_over_min',
        oldStatus: 'DELIVERING',
        newStatus: 'DELIVERED',
        changedBy: shipperActor.id,
        changedAt: '2026-12-05T08:00:00.000Z',
      },
    ];
    expect(() =>
      storage.submitReturn({ orderId: expiredOrder.id, reason: 'DAMAGED_OR_DEFECTIVE' }, customerActor)
    ).toThrow(/15 ngày/);
  });
});
