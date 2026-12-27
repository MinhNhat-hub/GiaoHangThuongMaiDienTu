import { describe, expect, it } from 'vitest';
import {
  getNormalizedLength,
  validateFreeText,
  validateOrderRecipient,
  validateRegisterInput,
} from '@/utils/validation';

const NFC_O_CIRCUMFLEX_DOT = '\u1ed9';
const NFD_O_CIRCUMFLEX_DOT = 'o\u0302\u0323';
const EMOJI = '\u{1F600}';

function createRegisterInput(
  overrides: Partial<Parameters<typeof validateRegisterInput>[0]> = {}
) {
  return {
    fullName: 'Nguyen Van A',
    email: 'customer.unicode@example.com',
    password: 'Password123',
    phoneNumber: '0912345678',
    ...overrides,
  };
}

function createRecipientInput(
  overrides: Partial<Parameters<typeof validateOrderRecipient>[0]> = {}
) {
  return {
    recipientName: 'Nguyen Van B',
    recipientPhone: '0912345678',
    deliveryAddress: '123 Le Loi, Quan 1',
    ...overrides,
  };
}

describe('Unicode code-point length validation on frontend', () => {
  // SRS: DI-2, section 4.2
  it('counts NFC, NFD, and surrogate-pair emoji by Unicode code points after NFC normalization', () => {
    expect(getNormalizedLength(NFC_O_CIRCUMFLEX_DOT)).toBe(1);
    expect(getNormalizedLength(NFD_O_CIRCUMFLEX_DOT)).toBe(1);
    expect(getNormalizedLength(EMOJI)).toBe(1);
    expect(getNormalizedLength(NFD_O_CIRCUMFLEX_DOT.repeat(100))).toBe(100);
    expect(getNormalizedLength(EMOJI.repeat(100))).toBe(100);
    expect(getNormalizedLength(EMOJI.repeat(101))).toBe(101);
  });

  // SRS: DI-2, section 4.2
  it('validates registration fullName after trimming and NFC code-point counting', () => {
    expect(
      validateRegisterInput(createRegisterInput({ fullName: NFC_O_CIRCUMFLEX_DOT.repeat(100) }))
        .fullName
    ).toBeUndefined();
    expect(
      validateRegisterInput(createRegisterInput({ fullName: NFD_O_CIRCUMFLEX_DOT.repeat(100) }))
        .fullName
    ).toBeUndefined();
    expect(
      validateRegisterInput(createRegisterInput({ fullName: EMOJI.repeat(100) })).fullName
    ).toBeUndefined();
    expect(
      validateRegisterInput(createRegisterInput({ fullName: `  ${'a'.repeat(100)}  ` })).fullName
    ).toBeUndefined();

    expect(
      validateRegisterInput(createRegisterInput({ fullName: EMOJI.repeat(101) })).fullName
    ).toBeDefined();
    expect(
      validateRegisterInput(createRegisterInput({ fullName: NFD_O_CIRCUMFLEX_DOT.repeat(101) }))
        .fullName
    ).toBeDefined();
  });

  // SRS: FR-55, section 4.2
  it('preserves leading and trailing spaces in password length and counts NFC code points', () => {
    expect(
      validateRegisterInput(createRegisterInput({ password: '  abcd  ' })).password
    ).toBeUndefined();
    expect(
      validateRegisterInput(createRegisterInput({ password: '  abc  ' })).password
    ).toBeDefined();
    expect(
      validateRegisterInput(createRegisterInput({ password: '        ' })).password
    ).toBeDefined();
    expect(
      validateRegisterInput(createRegisterInput({ password: EMOJI.repeat(8) })).password
    ).toBeUndefined();
    expect(
      validateRegisterInput(createRegisterInput({ password: EMOJI.repeat(7) })).password
    ).toBeDefined();
    expect(
      validateRegisterInput(createRegisterInput({ password: EMOJI.repeat(64) })).password
    ).toBeUndefined();
    expect(
      validateRegisterInput(createRegisterInput({ password: EMOJI.repeat(65) })).password
    ).toBeDefined();
    expect(
      validateRegisterInput(createRegisterInput({ password: NFD_O_CIRCUMFLEX_DOT.repeat(8) }))
        .password
    ).toBeUndefined();
    expect(
      validateRegisterInput(createRegisterInput({ password: NFD_O_CIRCUMFLEX_DOT.repeat(7) }))
        .password
    ).toBeDefined();
    expect(
      validateRegisterInput(createRegisterInput({ password: `  ${'a'.repeat(63)}` })).password
    ).toBeDefined();
  });

  // SRS: DI-2, section 4.2
  it('validates recipientName and deliveryAddress using trimmed NFC code-point length', () => {
    expect(
      validateOrderRecipient(createRecipientInput({ recipientName: EMOJI.repeat(100) }))
        .recipientName
    ).toBeUndefined();
    expect(
      validateOrderRecipient(
        createRecipientInput({ recipientName: `  ${NFD_O_CIRCUMFLEX_DOT.repeat(100)}  ` })
      ).recipientName
    ).toBeUndefined();
    expect(
      validateOrderRecipient(createRecipientInput({ recipientName: EMOJI.repeat(101) }))
        .recipientName
    ).toBeDefined();

    expect(
      validateOrderRecipient(createRecipientInput({ deliveryAddress: EMOJI.repeat(255) }))
        .deliveryAddress
    ).toBeUndefined();
    expect(
      validateOrderRecipient(
        createRecipientInput({ deliveryAddress: `  ${NFD_O_CIRCUMFLEX_DOT.repeat(255)}  ` })
      ).deliveryAddress
    ).toBeUndefined();
    expect(
      validateOrderRecipient(createRecipientInput({ deliveryAddress: EMOJI.repeat(256) }))
        .deliveryAddress
    ).toBeDefined();
  });

  // SRS: DI-2, section 4.2
  it('validates free-text fields using trimmed NFC code-point length', () => {
    const options = {
      required: true,
      requiredMessage: 'Required',
      fieldLabel: 'Ghi chu',
    };

    expect(validateFreeText(EMOJI.repeat(500), options)).toBeUndefined();
    expect(validateFreeText(`  ${NFD_O_CIRCUMFLEX_DOT.repeat(500)}  `, options)).toBeUndefined();
    expect(validateFreeText(EMOJI.repeat(501), options)).toBeDefined();
    expect(validateFreeText(NFD_O_CIRCUMFLEX_DOT.repeat(501), options)).toBeDefined();
  });
});
