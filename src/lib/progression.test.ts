import { describe, it, expect } from 'vitest';
import {
  DEFAULT_EQUIPMENT, availableLoads, maxLoadFor, nextLoadStep, suggestTarget,
  type ProgressionExercise, type LoggedSet,
} from './progression';

const curl: ProgressionExercise = {
  current_weight: 20, sets: 3, reps: 8, rep_min: 8, rep_max: 12, max_load: 35,
  equipment: 'dumbbell', weight_increment: 2.5, is_compound: false, active_technique: null,
};
const sets = (n: number, weight: number, reps: number, rir: number | null, technique: string | null = null): LoggedSet[] =>
  Array.from({ length: n }, () => ({ weight, reps, rir, technique }));

describe('equipment profile', () => {
  it('offers adjustable dumbbells 5-25 in 2.5 steps plus the fixed 35s', () => {
    const loads = availableLoads(DEFAULT_EQUIPMENT, 'dumbbell');
    expect(loads).toEqual([5, 7.5, 10, 12.5, 15, 17.5, 20, 22.5, 25, 35]);
  });
  it('caps the barbell at 130 and medicine balls at 30', () => {
    expect(maxLoadFor(DEFAULT_EQUIPMENT, 'barbell')).toBe(130);
    expect(availableLoads(DEFAULT_EQUIPMENT, 'medicine_ball')).toEqual([10, 30]);
  });
  it('jumps from 25 to the 35 pair, then has no next step', () => {
    expect(nextLoadStep({ ...curl, current_weight: 25 }, DEFAULT_EQUIPMENT)).toBe(35);
    expect(nextLoadStep({ ...curl, current_weight: 35 }, DEFAULT_EQUIPMENT)).toBeNull();
  });
  it('respects a lower max load stored on the exercise', () => {
    expect(nextLoadStep({ ...curl, current_weight: 25, max_load: 25 }, DEFAULT_EQUIPMENT)).toBeNull();
  });
});

describe('double progression', () => {
  it('steps up the load and resets to rep min when every set hit rep max at RIR 1+', () => {
    const s = suggestTarget(curl, sets(3, 20, 12, 1), DEFAULT_EQUIPMENT);
    expect(s.weight).toBe(22.5);
    expect(s.reps).toBe(8);
    expect(s.technique).toBeNull();
  });
  it('does not step up at RIR 0', () => {
    const s = suggestTarget(curl, sets(3, 20, 12, 0), DEFAULT_EQUIPMENT);
    expect(s.weight).toBe(20);
  });
  it('does not step up when one set missed rep max, and asks for one more rep', () => {
    const last = [...sets(2, 20, 12, 2), ...sets(1, 20, 10, 2)];
    const s = suggestTarget(curl, last, DEFAULT_EQUIPMENT);
    expect(s.weight).toBe(20);
    expect(s.reps).toBe(11);
  });
  it('does not step up when a set is missing or RIR was not logged', () => {
    expect(suggestTarget(curl, sets(2, 20, 12, 2), DEFAULT_EQUIPMENT).weight).toBe(20);
    expect(suggestTarget(curl, sets(3, 20, 12, null), DEFAULT_EQUIPMENT).weight).toBe(20);
  });
  it('does not step twice from the same session', () => {
    const stepped = { ...curl, current_weight: 22.5 };
    const s = suggestTarget(stepped, sets(3, 20, 12, 2), DEFAULT_EQUIPMENT);
    expect(s.weight).toBe(22.5);
    expect(s.reps).toBe(8);
  });
});

describe('technique fallback at the equipment max', () => {
  const maxed = { ...curl, current_weight: 35 };
  it('starts with more reps, capped at 20 for isolation and 15 for compound', () => {
    const iso = suggestTarget(maxed, sets(3, 35, 12, 1), DEFAULT_EQUIPMENT);
    expect(iso.technique).toBe('more_reps');
    expect(iso.weight).toBe(35);
    expect(iso.repMax).toBe(20);
    const compound = suggestTarget({ ...maxed, is_compound: true }, sets(3, 35, 12, 1), DEFAULT_EQUIPMENT);
    expect(compound.repMax).toBe(15);
  });
  it('keeps more reps until every set reaches the cap', () => {
    const ex = { ...maxed, active_technique: 'more_reps' };
    const s = suggestTarget(ex, sets(3, 35, 15, 1, 'more_reps'), DEFAULT_EQUIPMENT);
    expect(s.technique).toBe('more_reps');
    expect(s.reps).toBe(16);
  });
  it('walks the techniques in the given order', () => {
    const order = ['more_reps', 'slow_eccentric', 'pause', 'one_and_half', 'single_limb', 'rest_pause', 'mechanical_drop'];
    for (let i = 0; i < order.length - 1; i++) {
      const ex = { ...maxed, active_technique: order[i] };
      const top = order[i] === 'more_reps' ? 20 : 12;
      const s = suggestTarget(ex, sets(3, 35, top, 1, order[i]), DEFAULT_EQUIPMENT);
      expect(s.technique).toBe(order[i + 1]);
      expect(s.reps).toBe(8);
    }
  });
  it('stays on the last technique once all are used', () => {
    const ex = { ...maxed, active_technique: 'mechanical_drop' };
    const s = suggestTarget(ex, sets(3, 35, 12, 1, 'mechanical_drop'), DEFAULT_EQUIPMENT);
    expect(s.technique).toBe('mechanical_drop');
  });
});

describe('deload', () => {
  it('halves the sets and targets RIR 3-4 without progressing', () => {
    const s = suggestTarget({ ...curl, sets: 4 }, sets(4, 20, 12, 1), DEFAULT_EQUIPMENT, true);
    expect(s.sets).toBe(2);
    expect(s.rirTarget).toBe('3–4');
    expect(s.weight).toBe(20);
  });
});
