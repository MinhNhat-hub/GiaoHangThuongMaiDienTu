import { describe, expect, it } from 'vitest';
import { validateOrderRecipient } from '@/utils/validation';
import { VALID_RECIPIENT } from './helpers';

// Returns the phone error for a recipient form whose other fields are valid.
function phoneError(recipientPhone: string): string | undefined {
  return validateOrderRecipient({ ...VALID_RECIPIENT, recipientPhone }).recipientPhone;
}

describe('Function1 PhoneFormat', () => {
  it('UTCID01: "0123456789" is valid', () => {
    expect(phoneError('0123456789')).toBeUndefined();
  });

  it('UTCID02: "0912345678" is valid', () => {
    expect(phoneError('0912345678')).toBeUndefined();
  });

  it('UTCID03: "012345678" with 9 digits is invalid', () => {
    expect(phoneError('012345678')).toBeDefined();
  });

  it('UTCID04: "01234567890" with 11 digits is invalid', () => {
    expect(phoneError('01234567890')).toBeDefined();
  });

  it('UTCID05: "1912345678" not starting with 0 is invalid', () => {
    expect(phoneError('1912345678')).toBeDefined();
  });

  it('UTCID06: "09123a5678" with a letter is invalid', () => {
    expect(phoneError('09123a5678')).toBeDefined();
  });

  it('UTCID07: an empty phone number is invalid', () => {
    expect(phoneError('')).toBeDefined();
  });
});
