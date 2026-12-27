import { describe, expect, it } from 'vitest';
import { formatDateTimeVi } from '@/utils/date';

describe('Function19 DateTimeFormat', () => {
  // SRS: section 4.2
  it('UTCID01: 2026-11-13T00:30Z is displayed as 13/11/2026 07:30', () => {
    expect(formatDateTimeVi('2026-11-13T00:30Z')).toBe('13/11/2026 07:30');
  });

  // SRS: section 4.2
  it('UTCID02: 2026-12-31T17:00Z is displayed as 01/01/2027 00:00', () => {
    expect(formatDateTimeVi('2026-12-31T17:00Z')).toBe('01/01/2027 00:00');
  });

  // SRS: section 4.2
  it('UTCID03: 2026-01-05T03:04Z is displayed as 05/01/2026 10:04', () => {
    expect(formatDateTimeVi('2026-01-05T03:04Z')).toBe('05/01/2026 10:04');
  });
});
