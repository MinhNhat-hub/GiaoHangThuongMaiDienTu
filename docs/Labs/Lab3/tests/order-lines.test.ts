import { describe, expect, it } from 'vitest';
import { validateOrderLines } from '@/utils/validation';

// Returns the product error for an order with one line per given product.
function productError(...productIds: string[]): string | undefined {
  return validateOrderLines(productIds.map((productId) => ({ productId, quantity: '1' }))).productError;
}

describe('Function4 OrderLines', () => {
  // SRS: FR-1
  it('UTCID01: one line is valid', () => {
    expect(productError('prod_1')).toBeUndefined();
  });

  // SRS: FR-1
  it('UTCID02: two lines with different products are valid', () => {
    expect(productError('prod_1', 'prod_2')).toBeUndefined();
  });

  // SRS: FR-1, FR-6
  it('UTCID03: an order without lines is invalid', () => {
    expect(productError()).toBeDefined();
  });

  // SRS: FR-1
  it('UTCID04: two lines with the same product are invalid', () => {
    expect(productError('prod_1', 'prod_1')).toBeDefined();
  });
});
