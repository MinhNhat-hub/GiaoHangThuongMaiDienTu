import { beforeEach, describe, expect, it } from 'vitest';
import { Scenario } from './helpers';

describe('Function15 IssueReportStatus', () => {
  let scenario: Scenario;

  beforeEach(() => {
    scenario = new Scenario();
  });

  // SRS: FR-41, FR-43, 3.0.E1 (T9)
  it('UTCID01: damaged goods on a delivering order move it to damaged', () => {
    const order = scenario.delivering();
    scenario.report(order.id, 'DAMAGED');
    expect(scenario.status(order.id)).toBe('DAMAGED');
  });

  // SRS: FR-41, FR-43, 3.0.E2 (T5)
  it('UTCID02: a failed delivery on a delivering order moves it to failed delivery', () => {
    const order = scenario.delivering();
    scenario.report(order.id, 'FAILED_DELIVERY');
    expect(scenario.status(order.id)).toBe('FAILED_DELIVERY');
  });

  // SRS: FR-41, FR-43, 3.0.E3 (T10)
  it('UTCID03: lost goods on a delivering order move it to lost', () => {
    const order = scenario.delivering();
    scenario.report(order.id, 'LOST');
    expect(scenario.status(order.id)).toBe('LOST');
  });

  // SRS: FR-23, FR-41
  it('UTCID04: damaged goods on an order waiting for pickup is refused', () => {
    const order = scenario.waitingPickup();
    expect(() => scenario.report(order.id, 'DAMAGED')).toThrow();
    expect(scenario.status(order.id)).toBe('WAITING_PICKUP');
  });

  // SRS: FR-23, FR-41
  it('UTCID05: lost goods on a delivered order is refused', () => {
    const order = scenario.delivered();
    expect(() => scenario.report(order.id, 'LOST')).toThrow();
    expect(scenario.status(order.id)).toBe('DELIVERED');
  });
});
