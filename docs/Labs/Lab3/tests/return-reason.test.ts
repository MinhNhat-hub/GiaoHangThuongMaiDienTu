import { beforeEach, describe, expect, it } from 'vitest';
import { Scenario } from './helpers';

describe('Function9 ReturnReason', () => {
  let scenario: Scenario;
  let orderId: string;

  beforeEach(() => {
    scenario = new Scenario();
    orderId = scenario.delivered().id;
  });

  // Submits a return request with the given reason and description for a delivered order.
  function submit(reason: string, notes?: string) {
    return scenario.storage.submitReturn({ orderId, reason: reason as never, notes }, scenario.customer);
  }

  // Expects the return request to be refused and not saved.
  function expectRefused(reason: string, notes?: string): void {
    expect(() => submit(reason, notes)).toThrow();
    expect(scenario.storage.listReturns().filter((request) => request.orderId === orderId)).toHaveLength(0);
  }

  // SRS: FR-32, BR-04
  it('UTCID01: damaged or defective goods without a description is valid', () => {
    expect(submit('DAMAGED_OR_DEFECTIVE').status).toBe('PENDING_APPROVAL');
  });

  // SRS: FR-32, BR-04
  it('UTCID02: goods not received without a description is valid', () => {
    expect(submit('ITEM_NOT_RECEIVED').status).toBe('PENDING_APPROVAL');
  });

  // SRS: FR-32, BR-04
  it('UTCID03: other reason with the description "a" is valid', () => {
    expect(submit('OTHER', 'a').status).toBe('PENDING_APPROVAL');
  });

  // SRS: FR-32, BR-04, 5.0.E3
  it('UTCID04: other reason with an empty description is invalid', () => {
    expectRefused('OTHER', '');
  });

  // SRS: FR-32, BR-04, 5.0.E3
  it('UTCID05: other reason with a description of three spaces is invalid', () => {
    expectRefused('OTHER', '   ');
  });

  // SRS: FR-32, 5.0.E3
  it('UTCID06: a request without a reason is invalid', () => {
    expectRefused('');
  });

  // SRS: FR-32, BR-04
  it('UTCID07: a reason outside the list is invalid', () => {
    expectRefused('CHANGE_OF_MIND');
  });
});
