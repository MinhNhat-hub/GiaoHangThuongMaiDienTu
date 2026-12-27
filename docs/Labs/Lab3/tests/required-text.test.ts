import { describe, expect, it } from 'vitest';
import { validateOrderRecipient } from '@/utils/validation';
import { VALID_RECIPIENT } from './helpers';

// Returns the name error for a recipient form whose other fields are valid.
function nameError(recipientName: string): string | undefined {
  return validateOrderRecipient({ ...VALID_RECIPIENT, recipientName }).recipientName;
}

describe('Function3 RequiredText', () => {
  // SRS: FR-6, FR-52
  it('UTCID01: "a" is filled in', () => {
    expect(nameError('a')).toBeUndefined();
  });

  // SRS: FR-6, FR-52
  it('UTCID02: an empty text is missing', () => {
    expect(nameError('')).toBeDefined();
  });

  // SRS: FR-6, FR-52
  it('UTCID03: a text of three spaces is missing', () => {
    expect(nameError('   ')).toBeDefined();
  });
});
