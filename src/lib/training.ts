// Planner maths that is not about load progression: deload weeks, weekly volume,
// protein target and body measurements.

const DAY_MS = 86_400_000;

const toLocalDate = (d: Date | string) => {
  if (typeof d === 'string') {
    const [y, m, day] = d.slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, day);
  }
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

export const dateKey = (d: Date = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Week 1 starts on the program start date. */
export function programWeek(startDate: string, today: Date = new Date()): number {
  const days = Math.floor((toLocalDate(today).getTime() - toLocalDate(startDate).getTime()) / DAY_MS);
  return Math.floor(Math.max(0, days) / 7) + 1;
}

export const DELOAD_EVERY = 6;

export const isDeloadWeek = (week: number) => week % DELOAD_EVERY === 0;

export const VOLUME_GROUPS = [
  'Biceps', 'Triceps', 'Forearms', 'Abs', 'Obliques', 'Chest', 'Back', 'Shoulders', 'Legs',
] as const;
export type VolumeGroup = typeof VOLUME_GROUPS[number];

export const VOLUME_BAND = { min: 10, max: 20 };

const GROUP_BY_MUSCLE: Record<string, VolumeGroup> = {
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  grip: 'Forearms',
  abs: 'Abs',
  core: 'Abs',
  obliques: 'Obliques',
  chest: 'Chest',
  back: 'Back',
  lats: 'Back',
  traps: 'Back',
  'lower back': 'Back',
  shoulders: 'Shoulders',
  legs: 'Legs',
  quads: 'Legs',
  quadriceps: 'Legs',
  hamstrings: 'Legs',
  glutes: 'Legs',
  calves: 'Legs',
};

export const volumeGroupFor = (muscle: string | null | undefined): VolumeGroup | null =>
  (muscle && GROUP_BY_MUSCLE[muscle.trim().toLowerCase()]) || null;

/** A hard set is within 3 reps of failure; sets logged before RIR existed count too. */
export const isHardSet = (rir: number | null | undefined) => rir === null || rir === undefined || rir <= 3;

export function weeklyVolume(sets: { muscle: string | null; rir: number | null }[]): Record<VolumeGroup, number> {
  const totals = Object.fromEntries(VOLUME_GROUPS.map((g) => [g, 0])) as Record<VolumeGroup, number>;
  for (const s of sets) {
    const group = volumeGroupFor(s.muscle);
    if (group && isHardSet(s.rir)) totals[group] += 1;
  }
  return totals;
}

export const volumeStatus = (count: number) =>
  count < VOLUME_BAND.min ? 'below' : count > VOLUME_BAND.max ? 'above' : 'in';

/** Monday 00:00 of the week containing `d`. */
export function startOfWeek(d: Date = new Date()): Date {
  const day = toLocalDate(d);
  const offset = (day.getDay() + 6) % 7;
  day.setDate(day.getDate() - offset);
  return day;
}

export function proteinTarget(perLb: number, goalWeightLbs: number | null | undefined): number | null {
  if (!goalWeightLbs || goalWeightLbs <= 0) return null;
  return Math.round(perLb * goalWeightLbs);
}

/** Average of the entries from the 7 days ending on `endDate` (inclusive). */
export function sevenDayAverage(
  entries: { date: string; value: number | null }[],
  endDate: string,
): number | null {
  const end = toLocalDate(endDate).getTime();
  const start = end - 6 * DAY_MS;
  const values = entries
    .filter((e) => e.value !== null && e.value !== undefined)
    .filter((e) => {
      const t = toLocalDate(e.date).getTime();
      return t >= start && t <= end;
    })
    .map((e) => e.value as number);
  if (!values.length) return null;
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
}

export function waistToHeight(waistIn: number | null | undefined, heightIn: number | null | undefined): number | null {
  if (!waistIn || !heightIn) return null;
  return Math.round((waistIn / heightIn) * 100) / 100;
}
