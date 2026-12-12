// Progression engine: equipment loads, double progression and technique fallbacks.
// All weights are in lbs (the unit stored in the database).

export interface Equipment {
  dumbbell: { min: number; max: number; step: number; fixed: number[] };
  barbell: { min: number; max: number; step: number };
  medicine_balls: number[];
  heavy_bag: boolean;
  jump_rope: boolean;
}

export const DEFAULT_EQUIPMENT: Equipment = {
  dumbbell: { min: 5, max: 25, step: 2.5, fixed: [35] },
  barbell: { min: 45, max: 130, step: 5 },
  medicine_balls: [10, 30],
  heavy_bag: true,
  jump_rope: true,
};

export const EQUIPMENT_TYPES = [
  { value: 'dumbbell', label: 'Dumbbells' },
  { value: 'barbell', label: 'Barbell + bench' },
  { value: 'medicine_ball', label: 'Medicine ball' },
  { value: 'heavy_bag', label: 'Heavy bag' },
  { value: 'jump_rope', label: 'Jump rope' },
  { value: 'bodyweight', label: 'Bodyweight' },
] as const;

export type EquipmentType = typeof EQUIPMENT_TYPES[number]['value'];

export const TECHNIQUES = [
  { id: 'more_reps', label: 'More reps', how: 'Keep the load and keep adding reps past your usual top.' },
  { id: 'slow_eccentric', label: '3–4 s eccentric', how: 'Lower every rep for a slow 3–4 second count.' },
  { id: 'pause', label: 'Pause at the hardest point', how: 'Hold 1–2 seconds where the rep is hardest.' },
  { id: 'one_and_half', label: '1.5 reps', how: 'One full rep plus a half rep counts as one.' },
  { id: 'single_limb', label: 'Single-limb version', how: 'Do one arm or leg at a time with the same load.' },
  { id: 'rest_pause', label: 'Rest-pause', how: 'Go near failure, rest 15–20 seconds, then squeeze out more reps.' },
  { id: 'mechanical_drop', label: 'Mechanical drop set', how: 'When you stall, switch to an easier angle or grip and keep going.' },
] as const;

export type TechniqueId = typeof TECHNIQUES[number]['id'];

export const techniqueInfo = (id: string | null | undefined) =>
  TECHNIQUES.find((t) => t.id === id) ?? null;

/** Every load the equipment allows for an exercise type, lightest first. */
export function availableLoads(equipment: Equipment, type: string | null | undefined): number[] {
  const range = (min: number, max: number, step: number) => {
    const out: number[] = [];
    if (step <= 0) return out;
    for (let w = min; w <= max + 1e-9; w += step) out.push(Math.round(w * 100) / 100);
    return out;
  };
  if (type === 'dumbbell') {
    const d = equipment.dumbbell;
    return [...new Set([...range(d.min, d.max, d.step), ...d.fixed])].sort((a, b) => a - b);
  }
  if (type === 'barbell') {
    const b = equipment.barbell;
    return range(b.min, b.max, b.step);
  }
  if (type === 'medicine_ball') return [...equipment.medicine_balls].sort((a, b) => a - b);
  return [];
}

/** Heaviest load the equipment allows for a type; null when the type has no fixed limit. */
export function maxLoadFor(equipment: Equipment, type: string | null | undefined): number | null {
  if (type === 'bodyweight' || type === 'heavy_bag' || type === 'jump_rope') return 0;
  const loads = availableLoads(equipment, type);
  return loads.length ? loads[loads.length - 1] : null;
}

export interface ProgressionExercise {
  current_weight: number;
  sets: number;
  reps: number;
  rep_min: number;
  rep_max: number;
  max_load: number | null;
  equipment: string | null;
  weight_increment: number;
  is_compound: boolean;
  active_technique: string | null;
}

/** Next heavier load, or null when the exercise is already at its equipment limit. */
export function nextLoadStep(ex: ProgressionExercise, equipment: Equipment): number | null {
  const loads = availableLoads(equipment, ex.equipment);
  let next: number | null = null;
  if (loads.length) {
    next = loads.find((l) => l > ex.current_weight + 1e-9) ?? null;
  } else if (!ex.equipment && ex.weight_increment > 0) {
    next = ex.current_weight + ex.weight_increment;
  }
  if (next === null) return null;
  if (ex.max_load !== null && ex.max_load !== undefined && next > ex.max_load + 1e-9) return null;
  return next;
}

export interface LoggedSet {
  weight: number;
  reps: number;
  rir: number | null;
  technique: string | null;
}

export interface Suggestion {
  weight: number;
  reps: number;
  repMin: number;
  repMax: number;
  sets: number;
  technique: string | null;
  rirTarget: string;
  reason: string;
}

export const repCap = (isCompound: boolean) => (isCompound ? 15 : 20);

export function suggestTarget(
  ex: ProgressionExercise,
  lastSession: LoggedSet[],
  equipment: Equipment,
  deload = false,
): Suggestion {
  const technique = ex.active_technique ?? null;
  const cap = Math.max(repCap(ex.is_compound), ex.rep_max);
  const repMax = technique === 'more_reps' ? cap : ex.rep_max;
  const base = {
    weight: ex.current_weight,
    repMin: ex.rep_min,
    repMax,
    sets: ex.sets,
    technique,
    rirTarget: '1–2',
  };
  const clamp = (n: number) => Math.min(repMax, Math.max(ex.rep_min, n));

  if (deload) {
    return {
      ...base,
      reps: ex.rep_min,
      sets: Math.max(1, Math.ceil(ex.sets / 2)),
      rirTarget: '3–4',
      reason: 'Deload week: half the sets, stop 3–4 reps short.',
    };
  }

  if (lastSession.length === 0) {
    return { ...base, reps: clamp(ex.reps), reason: 'First session: find a load you can lift for the low end of the range.' };
  }

  const sameLoad = lastSession.every((s) => s.weight >= ex.current_weight - 1e-9);
  const sameTechnique = lastSession.every((s) => (s.technique ?? null) === technique);
  const lowest = Math.min(...lastSession.map((s) => s.reps));

  const earned =
    sameLoad &&
    sameTechnique &&
    lastSession.length >= ex.sets &&
    lastSession.every((s) => s.reps >= repMax && s.rir !== null && s.rir >= 1);

  if (!earned) {
    if (!sameLoad || !sameTechnique) {
      return { ...base, reps: ex.rep_min, reason: 'New load or technique: start at the bottom of the range.' };
    }
    return {
      ...base,
      reps: clamp(lowest + 1),
      reason: lowest >= repMax
        ? 'Hit the top of the range on every set with at least 1 rep in reserve to move up.'
        : 'Same load. Add a rep until every set reaches the top of the range.',
    };
  }

  const next = nextLoadStep(ex, equipment);
  if (next !== null) {
    return {
      ...base,
      weight: next,
      reps: ex.rep_min,
      repMax: ex.rep_max,
      technique: null,
      reason: 'Every set hit the top of the range. Step up the load and start again at the bottom.',
    };
  }

  // At the equipment limit: move to the next unused technique.
  const order = TECHNIQUES.map((t) => t.id as string);
  let idx = technique ? order.indexOf(technique) + 1 : 0;
  if (order[idx] === 'more_reps' && ex.rep_max >= cap) idx += 1;
  if (idx >= order.length) {
    return { ...base, reps: clamp(lowest), reason: 'You have used every technique at this load. Keep the drop sets and push the reps.' };
  }
  const nextTechnique = order[idx];
  const info = techniqueInfo(nextTechnique)!;
  if (nextTechnique === 'more_reps') {
    return {
      ...base,
      technique: nextTechnique,
      repMax: cap,
      reps: Math.min(cap, ex.rep_max + 1),
      reason: `You are at your heaviest available load. Keep it and build up to ${cap} reps.`,
    };
  }
  return {
    ...base,
    technique: nextTechnique,
    repMax: ex.rep_max,
    reps: ex.rep_min,
    reason: `You are at your heaviest available load. Next technique: ${info.label}.`,
  };
}
