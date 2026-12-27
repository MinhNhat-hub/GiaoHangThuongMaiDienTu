import { beforeEach, describe, expect, it } from 'vitest';
import { Scenario } from './helpers';

describe('Function17 ResolveAllowed', () => {
  let scenario: Scenario;

  beforeEach(() => {
    scenario = new Scenario();
  });

  // Records a result for the issue and returns the updated issue.
  function resolve(issueId: string) {
    return scenario.storage.resolveIssue(issueId, { resolutionNotes: 'Đã xử lý' }, scenario.admin);
  }

  // SRS: FR-50, BR-06
  it('UTCID01: 3 failed deliveries can be resolved once the order is returning', () => {
    const { orderId, issueId } = scenario.failedDelivery(3);
    scenario.storage.returnShipment(orderId, scenario.admin);
    expect(resolve(issueId).resolved).toBe(true);
  });

  // SRS: FR-50, BR-06
  it('UTCID02: 3 failed deliveries cannot be resolved before the order is returning', () => {
    const { issueId } = scenario.failedDelivery(3);
    expect(() => resolve(issueId)).toThrow();
    expect(scenario.storage.findIssueById(issueId)!.resolved).toBe(false);
  });

  // SRS: FR-50, BR-06
  it('UTCID03: 2 failed deliveries can be resolved', () => {
    expect(resolve(scenario.failedDelivery(2).issueId).resolved).toBe(true);
  });

  // SRS: FR-50, BR-06
  it('UTCID04: 1 failed delivery can be resolved while the order is delivering again', () => {
    const { orderId, issueId } = scenario.failedDelivery(1);
    scenario.startDelivery(orderId);
    expect(resolve(issueId).resolved).toBe(true);
  });

  // SRS: FR-50
  it('UTCID05: a damaged goods issue can be resolved', () => {
    expect(resolve(scenario.report(scenario.delivering().id, 'DAMAGED')).resolved).toBe(true);
  });

  // SRS: FR-50
  it('UTCID06: a lost goods issue can be resolved', () => {
    expect(resolve(scenario.report(scenario.delivering().id, 'LOST')).resolved).toBe(true);
  });
});
