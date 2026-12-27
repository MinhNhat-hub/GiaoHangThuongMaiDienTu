import { beforeEach, describe, expect, it } from 'vitest';
import { Scenario } from './helpers';

describe('Function12 ReturnTransition', () => {
  let scenario: Scenario;
  let requestId: string;

  beforeEach(() => {
    scenario = new Scenario();
    requestId = scenario.requestReturn(scenario.delivered().id).id;
  });

  // Returns the current status of the return request under test.
  function status(): string {
    return scenario.storage.findReturnById(requestId)!.status;
  }

  // SRS: FR-33, BR-01 (R1)
  it('UTCID01: a new request starts waiting for approval', () => {
    expect(status()).toBe('PENDING_APPROVAL');
  });

  // SRS: FR-36, BR-01 (R2)
  it('UTCID02: waiting for approval to accepted is allowed', () => {
    scenario.approve(requestId);
    expect(status()).toBe('ACCEPTED');
  });

  // SRS: FR-37, BR-01 (R3)
  it('UTCID03: waiting for approval to rejected is allowed', () => {
    scenario.reject(requestId);
    expect(status()).toBe('REJECTED');
  });

  // SRS: FR-39, BR-01 (R4)
  it('UTCID04: accepted to completed is allowed', () => {
    scenario.approve(requestId);
    scenario.storage.completeReturn(requestId);
    expect(status()).toBe('COMPLETED');
  });

  // SRS: FR-40, BR-01, 6.0.E1
  it('UTCID05: rejected to accepted is refused', () => {
    scenario.reject(requestId);
    expect(() => scenario.approve(requestId)).toThrow();
    expect(status()).toBe('REJECTED');
  });

  // SRS: FR-40, BR-01
  it('UTCID06: a completed request cannot go back to waiting for approval', () => {
    const { orderId } = scenario.approve(requestId);
    scenario.storage.completeReturn(requestId);
    expect(() => scenario.requestReturn(orderId)).toThrow();
    expect(status()).toBe('COMPLETED');
  });

  // SRS: FR-40, BR-01
  it('UTCID07: waiting for approval to completed is refused', () => {
    expect(() => scenario.storage.completeReturn(requestId)).toThrow();
    expect(status()).toBe('PENDING_APPROVAL');
  });
});
