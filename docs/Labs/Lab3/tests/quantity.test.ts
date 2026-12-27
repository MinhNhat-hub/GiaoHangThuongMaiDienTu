import { describe, expect, it } from 'vitest';
import { validateOrderLines } from '@/utils/validation';

// Returns the quantity error for an order with one product line.
function quantityError(quantity: string): string | undefined {
  return validateOrderLines([{ productId: 'prod_1', quantity }]).quantityError;
}

describe('Function2 Quantity', () => {
  // SRS: FR-2
  it('UTCID01: 1 is valid', () => {
    expect(quantityError('1')).toBeUndefined();
  });

  // SRS: FR-2
  it('UTCID02: 2 is valid', () => {
    expect(quantityError('2')).toBeUndefined();
  });

  // SRS: FR-2
  it('UTCID03: 1000 is valid', () => {
    expect(quantityError('1000')).toBeUndefined();
  });

  // SRS: FR-2, FR-7
  it('UTCID04: 0 is invalid', () => {
    expect(quantityError('0')).toBeDefined();
  });

  // SRS: FR-2, FR-7
  it('UTCID05: -1 is invalid', () => {
    expect(quantityError('-1')).toBeDefined();
  });

  // SRS: FR-2, FR-7
  it('UTCID06: 1.5 is invalid', () => {
    expect(quantityError('1.5')).toBeDefined();
  });

  // SRS: FR-2, FR-7
  it('UTCID07: "abc" is invalid', () => {
    expect(quantityError('abc')).toBeDefined();
  });

  // SRS: FR-2, FR-6
  it('UTCID08: an empty quantity is invalid', () => {
    expect(quantityError('')).toBeDefined();
  });
});
