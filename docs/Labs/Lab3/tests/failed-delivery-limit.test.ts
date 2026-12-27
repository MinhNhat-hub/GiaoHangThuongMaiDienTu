import { beforeEach, describe, expect, it } from 'vitest';
import { Scenario } from './helpers';

describe('Function13 FailedDeliveryLimit', () => {
  let scenario: Scenario;

  beforeEach(() => {
    scenario = new Scenario();
  });

  // Expects an order below the limit to refuse the return and allow another delivery.
  function expectRedeliveryOnly(attempts: number): void {
    const { orderId } = scenario.failedDelivery(attempts);
    expect(() => scenario.storage.returnShipment(orderId, scenario.admin)).toThrow();
    expect(scenario.status(orderId)).toBe('FAILED_DELIVERY');
    expect(scenario.startDelivery(orderId).status).toBe('DELIVERING');
  }

  // SRS: BR-06, FR-22, FR-45, 7.0.E1
  it('UTCID01: after 1 failed delivery the order can be redelivered but not returned', () => {
    expectRedeliveryOnly(1);
  });

  // SRS: BR-06, FR-22, FR-45, 7.0.E1
  it('UTCID02: after 2 failed deliveries the order can be redelivered but not returned', () => {
    expectRedeliveryOnly(2);
  });

  // SRS: BR-06, FR-23, FR-45
  it('UTCID03: after 3 failed deliveries the order can be returned but not redelivered', () => {
    const { orderId } = scenario.failedDelivery(3);
    expect(() => scenario.startDelivery(orderId)).toThrow();
    expect(scenario.status(orderId)).toBe('FAILED_DELIVERY');
    expect(scenario.storage.returnShipment(orderId, scenario.admin).status).toBe('RETURNING');
  });
});
