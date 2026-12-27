import { describe, expect, it } from 'vitest';
import type { StatusHistoryEntry } from '@/types/api';
import { sortStatusHistoryAsc } from '@/utils/order';

const ENTRY_A = entry('A', '07:00');
const ENTRY_B = entry('B', '08:00');
const ENTRY_C = entry('C', '09:00');

// Builds a history entry recorded at the given time of one day.
function entry(id: string, time: string): StatusHistoryEntry {
  return {
    id,
    oldStatus: null,
    newStatus: 'PENDING_CONFIRMATION',
    changedBy: 'user',
    changedAt: `2026-11-13T${time}:00Z`,
  };
}

// Returns the entry ids in the order they are displayed.
function displayedIds(entries: StatusHistoryEntry[]) {
  return sortStatusHistoryAsc(entries).map((item) => item.id);
}

describe('Function18 HistoryOrder', () => {
  // SRS: FR-27
  it('UTCID01: unordered entries are displayed from oldest to newest', () => {
    expect(displayedIds([ENTRY_C, ENTRY_A, ENTRY_B])).toEqual(['A', 'B', 'C']);
  });

  // SRS: FR-27
  it('UTCID02: entries already in order keep their order', () => {
    expect(displayedIds([ENTRY_A, ENTRY_B, ENTRY_C])).toEqual(['A', 'B', 'C']);
  });
});
