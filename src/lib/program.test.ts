import { describe, it, expect, vi } from 'vitest';

vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));

import { PROGRAM_DAYS, PROGRAM_EXERCISES, dayRows } from './program';

const circuitOf = (dow: number) => {
  const day = PROGRAM_DAYS.find((d) => d.dayOfWeek === dow)!;
  return [...new Set(dayRows(day).map((r) => r.circuit).filter(Boolean))];
};

describe('garage program', () => {
  it('attaches core circuits A to Mon/Thu, B to Tue/Fri, C to Wed/Sat and none to Sunday', () => {
    expect([1, 4].map(circuitOf)).toEqual([['Core A'], ['Core A']]);
    expect([2, 5].map(circuitOf)).toEqual([['Core B'], ['Core B']]);
    expect([3, 6].map(circuitOf)).toEqual([['Core C'], ['Core C']]);
    expect(circuitOf(0)).toEqual([]);
  });
  it('pairs Thursday supersets A, B and C', () => {
    const thu = dayRows(PROGRAM_DAYS.find((d) => d.dayOfWeek === 4)!);
    for (const g of ['A', 'B', 'C']) expect(thu.filter((r) => r.superset_group === g)).toHaveLength(2);
  });
  it('only references exercises that exist', () => {
    const keys = new Set(PROGRAM_EXERCISES.map((e) => e.key));
    for (const day of PROGRAM_DAYS) for (const row of dayRows(day)) expect(keys.has(row.key)).toBe(true);
  });
});
