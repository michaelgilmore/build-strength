import { describe, it, expect } from 'vitest';
import {
  programWeek, isDeloadWeek, weeklyVolume, volumeStatus, proteinTarget, sevenDayAverage, waistToHeight,
} from './training';

describe('deload schedule', () => {
  it('counts weeks from the start date', () => {
    expect(programWeek('2025-01-06', new Date(2025, 0, 6))).toBe(1);
    expect(programWeek('2025-01-06', new Date(2025, 0, 12))).toBe(1);
    expect(programWeek('2025-01-06', new Date(2025, 0, 13))).toBe(2);
    expect(programWeek('2025-01-06', new Date(2025, 1, 10))).toBe(6);
  });
  it('deloads every 6th week', () => {
    expect([1, 5, 6, 7, 12].map(isDeloadWeek)).toEqual([false, false, true, false, true]);
  });
});

describe('weekly volume', () => {
  it('counts hard sets per group and ignores easy ones', () => {
    const v = weeklyVolume([
      { muscle: 'Biceps', rir: 1 },
      { muscle: 'Biceps', rir: 4 },
      { muscle: 'Quads', rir: 2 },
      { muscle: 'Hamstrings', rir: 0 },
      { muscle: 'Core', rir: null },
    ]);
    expect(v.Biceps).toBe(1);
    expect(v.Legs).toBe(2);
    expect(v.Abs).toBe(1);
  });
  it('uses a 10-20 set band', () => {
    expect([9, 10, 20, 21].map(volumeStatus)).toEqual(['below', 'in', 'in', 'above']);
  });
});

describe('nutrition and body', () => {
  it('sets protein from g/lb of goal weight', () => {
    expect(proteinTarget(0.8, 180)).toBe(144);
    expect(proteinTarget(0.8, null)).toBeNull();
  });
  it('averages body weight over the last 7 days only', () => {
    const entries = [
      { date: '2025-03-01', value: 200 },
      { date: '2025-03-04', value: 181 },
      { date: '2025-03-08', value: 180 },
      { date: '2025-03-10', value: 179 },
    ];
    expect(sevenDayAverage(entries, '2025-03-10')).toBe(180);
  });
  it('computes waist-to-height ratio', () => {
    expect(waistToHeight(35, 70)).toBe(0.5);
    expect(waistToHeight(35, null)).toBeNull();
  });
});
