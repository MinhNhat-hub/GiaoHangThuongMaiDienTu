import { describe, expect, it } from 'vitest';
import { validateFreeText, validateOrderRecipient, validateRegisterInput } from '@/utils/validation';
import { VALID_RECIPIENT, VALID_REGISTER } from './helpers';

const EMAIL_DOMAIN = '@gmail.com';

// Returns the full name error for a name of the given length.
function fullNameError(length: number): string | undefined {
  return validateRegisterInput({ ...VALID_REGISTER, fullName: 'a'.repeat(length) }).fullName;
}

// Returns the email error for an email address of the given total length.
function emailError(length: number): string | undefined {
  const email = 'a'.repeat(length - EMAIL_DOMAIN.length) + EMAIL_DOMAIN;
  return validateRegisterInput({ ...VALID_REGISTER, email }).email;
}

// Returns the address error for a delivery address of the given length.
function addressError(length: number): string | undefined {
  return validateOrderRecipient({ ...VALID_RECIPIENT, deliveryAddress: 'a'.repeat(length) }).deliveryAddress;
}

// Returns the error for a return description of the given length.
function descriptionError(length: number): string | undefined {
  return validateFreeText('a'.repeat(length), {
    required: true,
    requiredMessage: 'Required',
    fieldLabel: 'Description',
  });
}

describe('Function5 MaxLength', () => {
  // SRS: DI-2, section 4.2
  it('UTCID01: a full name of 100 characters is accepted', () => {
    expect(fullNameError(100)).toBeUndefined();
  });

  // SRS: DI-2, section 4.2
  it('UTCID02: a full name of 101 characters is refused with the limit', () => {
    expect(fullNameError(101)).toContain('100');
  });

  // SRS: DI-2, section 4.2
  it('UTCID03: an email of 254 characters is accepted', () => {
    expect(emailError(254)).toBeUndefined();
  });

  // SRS: DI-2, section 4.2
  it('UTCID04: an email of 255 characters is refused with the limit', () => {
    expect(emailError(255)).toContain('254');
  });

  // SRS: DI-2, section 4.2
  it('UTCID05: a delivery address of 255 characters is accepted', () => {
    expect(addressError(255)).toBeUndefined();
  });

  // SRS: DI-2, section 4.2
  it('UTCID06: a delivery address of 256 characters is refused with the limit', () => {
    expect(addressError(256)).toContain('255');
  });

  // SRS: DI-2, section 4.2
  it('UTCID07: a return description of 500 characters is accepted', () => {
    expect(descriptionError(500)).toBeUndefined();
  });

  // SRS: DI-2, section 4.2
  it('UTCID08: a return description of 501 characters is refused with the limit', () => {
    expect(descriptionError(501)).toContain('500');
  });
});
