import { describe, expect, it } from 'vitest';
import type { OrderStatusCode } from '@/constants/status-map';
import { Scenario, type ReturnReason } from './helpers';

// Approves a return request with the given reason and returns the resulting order status.
function statusAfterApproval(reason: ReturnReason): OrderStatusCode {
  const scenario = new Scenario();
  const order = scenario.delivered();
  scenario.approve(scenario.requestReturn(order.id, reason).id);
  return scenario.status(order.id);
}

describe('Function14 ReturnApprovalStatus', () => {
  // SRS: FR-38, BR-05 (T11)
  it('UTCID01: damaged or defective goods move the order to damaged', () => {
    expect(statusAfterApproval('DAMAGED_OR_DEFECTIVE')).toBe('DAMAGED');
  });

  // SRS: FR-38, BR-05 (T12)
  it('UTCID02: goods not received move the order to lost', () => {
    expect(statusAfterApproval('ITEM_NOT_RECEIVED')).toBe('LOST');
  });

  // SRS: FR-38, BR-05
  it('UTCID03: other reason keeps the order delivered', () => {
    expect(statusAfterApproval('OTHER')).toBe('DELIVERED');
  });
});
