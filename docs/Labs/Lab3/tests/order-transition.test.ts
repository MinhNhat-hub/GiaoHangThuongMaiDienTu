import { beforeEach, describe, expect, it } from 'vitest';
import type { OrderStatusCode } from '@/constants/status-map';
import { Scenario } from './helpers';

describe('Function11 OrderTransition', () => {
  let scenario: Scenario;

  beforeEach(() => {
    scenario = new Scenario();
  });

  // Expects an action to be refused and the order to keep its status.
  function expectRefused(orderId: string, kept: OrderStatusCode, action: () => unknown): void {
    expect(action).toThrow();
    expect(scenario.status(orderId)).toBe(kept);
  }

  // SRS: FR-10, BR-01 (T1)
  it('UTCID01: a new order starts waiting for confirmation', () => {
    expect(scenario.pending().status).toBe('PENDING_CONFIRMATION');
  });

  // SRS: FR-18, BR-01 (T2)
  it('UTCID02: waiting for confirmation to waiting for pickup is allowed', () => {
    const order = scenario.pending();
    scenario.storage.createShipment(order.id, scenario.shipper.id, scenario.admin);
    expect(scenario.status(order.id)).toBe('WAITING_PICKUP');
  });

  // SRS: FR-22, BR-01 (T3)
  it('UTCID03: waiting for pickup to delivering is allowed', () => {
    const order = scenario.waitingPickup();
    scenario.startDelivery(order.id);
    expect(scenario.status(order.id)).toBe('DELIVERING');
  });

  // SRS: FR-22, BR-01 (T4)
  it('UTCID04: delivering to delivered is allowed', () => {
    const order = scenario.delivering();
    scenario.confirmDelivered(order.id);
    expect(scenario.status(order.id)).toBe('DELIVERED');
  });

  // SRS: FR-43, BR-01, 3.0.E2 (T5)
  it('UTCID05: delivering to failed delivery is allowed', () => {
    const order = scenario.delivering();
    scenario.report(order.id, 'FAILED_DELIVERY');
    expect(scenario.status(order.id)).toBe('FAILED_DELIVERY');
  });

  // SRS: FR-22, BR-01, BR-06 (T6)
  it('UTCID06: failed delivery to delivering is allowed', () => {
    const { orderId } = scenario.failedDelivery(1);
    scenario.startDelivery(orderId);
    expect(scenario.status(orderId)).toBe('DELIVERING');
  });

  // SRS: FR-45, BR-01, BR-06 (T7)
  it('UTCID07: failed delivery to returning is allowed', () => {
    const { orderId } = scenario.failedDelivery(3);
    scenario.storage.returnShipment(orderId, scenario.admin);
    expect(scenario.status(orderId)).toBe('RETURNING');
  });

  // SRS: FR-46, BR-01 (T8)
  it('UTCID08: returning to returned to seller is allowed', () => {
    const { orderId } = scenario.failedDelivery(3);
    scenario.storage.returnShipment(orderId, scenario.admin);
    scenario.storage.confirmReturnedShipment(orderId, scenario.admin);
    expect(scenario.status(orderId)).toBe('RETURNED_TO_SELLER');
  });

  // SRS: FR-43, BR-01, 3.0.E1 (T9)
  it('UTCID09: delivering to damaged is allowed', () => {
    const order = scenario.delivering();
    scenario.report(order.id, 'DAMAGED');
    expect(scenario.status(order.id)).toBe('DAMAGED');
  });

  // SRS: FR-43, BR-01, 3.0.E3 (T10)
  it('UTCID10: delivering to lost is allowed', () => {
    const order = scenario.delivering();
    scenario.report(order.id, 'LOST');
    expect(scenario.status(order.id)).toBe('LOST');
  });

  // SRS: FR-38, BR-01, BR-05 (T11)
  it('UTCID11: delivered to damaged is allowed through an approved return', () => {
    const order = scenario.delivered();
    scenario.approve(scenario.requestReturn(order.id, 'DAMAGED_OR_DEFECTIVE').id);
    expect(scenario.status(order.id)).toBe('DAMAGED');
  });

  // SRS: FR-38, BR-01, BR-05 (T12)
  it('UTCID12: delivered to lost is allowed through an approved return', () => {
    const order = scenario.delivered();
    scenario.approve(scenario.requestReturn(order.id, 'ITEM_NOT_RECEIVED').id);
    expect(scenario.status(order.id)).toBe('LOST');
  });

  // SRS: FR-23, BR-01
  it('UTCID13: waiting for confirmation to delivering is refused', () => {
    const order = scenario.pending();
    expectRefused(order.id, 'PENDING_CONFIRMATION', () => scenario.startDelivery(order.id));
  });

  // SRS: FR-23, BR-01
  it('UTCID14: delivered to delivering is refused', () => {
    const order = scenario.delivered();
    expectRefused(order.id, 'DELIVERED', () => scenario.startDelivery(order.id));
  });

  // SRS: FR-23, BR-01
  it('UTCID15: lost to delivered is refused', () => {
    const order = scenario.delivering();
    scenario.report(order.id, 'LOST');
    expectRefused(order.id, 'LOST', () => scenario.confirmDelivered(order.id));
  });

  // SRS: FR-23, FR-41, BR-01
  it('UTCID16: waiting for pickup to failed delivery is refused', () => {
    const order = scenario.waitingPickup();
    expectRefused(order.id, 'WAITING_PICKUP', () => scenario.report(order.id, 'FAILED_DELIVERY'));
  });
});
