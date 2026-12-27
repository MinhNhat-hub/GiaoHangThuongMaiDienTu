import { beforeEach, describe, expect, it } from 'vitest';
import { AppStorage } from '@/server/storage';

describe('Function7 EmailMatch', () => {
  let storage: AppStorage;

  beforeEach(() => {
    storage = new AppStorage();
    storage.reset();
    storage.createUser({ fullName: 'Nguyen Van An', email: 'an@gmail.com', passwordHash: 'unused' });
  });

  // SRS: FR-54, FR-58
  it('UTCID01: "  An@Gmail.com " matches "an@gmail.com"', () => {
    expect(storage.findUserByEmail('  An@Gmail.com ')?.email).toBe('an@gmail.com');
  });

  // SRS: FR-54, FR-58
  it('UTCID02: "AN@GMAIL.COM" matches "an@gmail.com"', () => {
    expect(storage.findUserByEmail('AN@GMAIL.COM')?.email).toBe('an@gmail.com');
  });

  // SRS: FR-54, FR-58
  it('UTCID03: "an2@gmail.com" does not match "an@gmail.com"', () => {
    expect(storage.findUserByEmail('an2@gmail.com')).toBeUndefined();
  });
});
