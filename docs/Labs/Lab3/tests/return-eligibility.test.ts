import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Scenario } from './helpers';

const DELIVERED_AT = new Date('2026-11-01T10:00:00Z');
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const RETURN_WINDOW = 15 * 24 * HOUR;

describe('Function10 ReturnEligibility', () => {
  let scenario: Scenario;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(DELIVERED_AT);
    scenario = new Scenario();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // Delivers an order and moves the clock forward by the given time.
  function deliveredFor(elapsed: number): string {
    const orderId = scenario.delivered().id;
    vi.setSystemTime(DELIVERED_AT.getTime() + elapsed);
    return orderId;
  }

  // SRS: FR-31, BR-03
  it('UTCID01: a request one minute before the 15-day limit is allowed', () => {
    expect(scenario.requestReturn(deliveredFor(RETURN_WINDOW - MINUTE)).status).toBe('PENDING_APPROVAL');
  });

  // SRS: FR-31, BR-03
  it('UTCID02: a request exactly at the 15-day limit is allowed', () => {
    expect(scenario.requestReturn(deliveredFor(RETURN_WINDOW)).status).toBe('PENDING_APPROVAL');
  });

  // SRS: FR-31, BR-03, 5.0.E2
  it('UTCID03: a request one minute after the 15-day limit is refused', () => {
    const orderId = deliveredFor(RETURN_WINDOW + MINUTE);
    expect(() => scenario.requestReturn(orderId)).toThrow();
  });

  // SRS: FR-30, FR-31, BR-02, BR-03
  it('UTCID04: a request one hour after delivery is allowed', () => {
    expect(scenario.requestReturn(deliveredFor(HOUR)).status).toBe('PENDING_APPROVAL');
  });

  // SRS: FR-30, 5.0.E4
  it('UTCID05: a second request for the same order is refused', () => {
    const orderId = deliveredFor(HOUR);
    scenario.requestReturn(orderId);
    expect(() => scenario.requestReturn(orderId)).toThrow();
  });

  // SRS: FR-30, BR-02, 5.0.E1
  it('UTCID06: a request for a delivering order is refused', () => {
    const orderId = scenario.delivering().id;
    expect(() => scenario.requestReturn(orderId)).toThrow();
  });

  // SRS: FR-30, BR-02, 5.0.E1
  it('UTCID07: a request for a damaged order is refused', () => {
    const orderId = scenario.delivering().id;
    scenario.report(orderId, 'DAMAGED');
    expect(() => scenario.requestReturn(orderId)).toThrow();
  });
});
