import { describe, expect, it } from 'vitest';
import { AppStorage } from '@/server/storage';

describe('AppStorage.listAssignedShipments', () => {
  // SRS: FR-19, SEC-4
  it('returns all seeded orders assigned to the shipper including delivered, returning, and terminal statuses', () => {
    const storage = new AppStorage();
    storage.reset();

    const assigned = storage.listAssignedShipments('shp_1');
    const statuses = new Set(assigned.map((order) => order.status));

    expect(statuses.has('WAITING_PICKUP')).toBe(true);
    expect(statuses.has('DELIVERING')).toBe(true);
    expect(statuses.has('DELIVERED')).toBe(true);
    expect(statuses.has('FAILED_DELIVERY')).toBe(true);
    expect(statuses.has('RETURNING')).toBe(true);
    expect(statuses.has('RETURNED_TO_SELLER')).toBe(true);
    expect(statuses.has('LOST')).toBe(true);
    expect(assigned.every((order) => order.shipment?.shipperId === 'shp_1')).toBe(true);
    expect(assigned.some((order) => order.id === 'ord_5' || order.id === 'ord_11')).toBe(false);
    expect(assigned.some((order) => order.status === 'PENDING_CONFIRMATION')).toBe(false);
    expect(storage.listAssignedShipments('shp_unknown')).toEqual([]);
  });

  // SRS: FR-19
  it('keeps damaged and lost orders in the assigned list after reporting issues', () => {
    const storage = new AppStorage();
    storage.reset();

    const admin = storage.findUserByEmail('admin@store.vn');
    const customer = storage.findUserByEmail('cust@example.com');
    const shipper = storage.findUserByEmail('shipper@store.vn');
    expect(admin).toBeDefined();
    expect(customer).toBeDefined();
    expect(shipper).toBeDefined();

    const damagedOrder = storage.createOrder(
      {
        recipientName: 'Customer A',
        recipientPhone: '0901234567',
        deliveryAddress: '123 Main St',
        items: [{ productId: 'prod_1', quantity: 1 }],
      },
      customer!
    );
    storage.createShipment(damagedOrder.id, shipper!.id, admin!);
    storage.updateShipmentStatus(damagedOrder.id, 'START_DELIVERY', shipper!);
    storage.reportIssue(damagedOrder.id, { issueType: 'DAMAGED', notes: 'Box crushed' }, shipper!);

    const lostOrder = storage.createOrder(
      {
        recipientName: 'Customer B',
        recipientPhone: '0901234568',
        deliveryAddress: '456 Main St',
        items: [{ productId: 'prod_1', quantity: 1 }],
      },
      customer!
    );
    storage.createShipment(lostOrder.id, shipper!.id, admin!);
    storage.updateShipmentStatus(lostOrder.id, 'START_DELIVERY', shipper!);
    storage.reportIssue(lostOrder.id, { issueType: 'LOST', notes: 'Missing parcel' }, shipper!);

    const assigned = storage.listAssignedShipments(shipper!.id);
    expect(assigned.find((order) => order.id === damagedOrder.id)?.status).toBe('DAMAGED');
    expect(assigned.find((order) => order.id === lostOrder.id)?.status).toBe('LOST');
  });
});
