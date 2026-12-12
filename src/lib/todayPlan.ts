// Builds the Today screen's plan: last session's sets and the suggested target per exercise,
// and saves any load step or technique change the progression engine calls for.
import { supabase } from '@/integrations/supabase/client';
import { suggestTarget, type Equipment, type LoggedSet, type Suggestion } from './progression';
import { dateKey } from './training';

export interface ExercisePlan {
  last: LoggedSet[];
  lastDate: string | null;
  suggestion: Suggestion;
}

export async function buildPlan<T extends { id: string } & Record<string, any>>(
  userId: string,
  exercises: T[],
  equipment: Equipment,
  deload: boolean,
): Promise<{ exercises: T[]; plan: Record<string, ExercisePlan> }> {
  const plan: Record<string, ExercisePlan> = {};
  if (exercises.length === 0) return { exercises, plan };

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const { data: logs } = await supabase
    .from('workout_logs')
    .select('exercise_id, weight_used, reps, rir, technique, completed_at')
    .eq('user_id', userId)
    .in('exercise_id', exercises.map((e) => e.id))
    .lt('completed_at', todayStart.toISOString())
    .order('completed_at', { ascending: false })
    .limit(1000);

  const patched: T[] = [];
  for (const ex of exercises) {
    const rows = (logs ?? []).filter((l) => l.exercise_id === ex.id);
    const lastDate = rows.length ? dateKey(new Date(rows[0].completed_at)) : null;
    const last: LoggedSet[] = rows
      .filter((l) => dateKey(new Date(l.completed_at)) === lastDate)
      .reverse()
      .map((l) => ({ weight: Number(l.weight_used), reps: l.reps, rir: l.rir, technique: l.technique }));

    const suggestion = suggestTarget(
      {
        current_weight: Number(ex.current_weight),
        sets: ex.sets,
        reps: ex.reps,
        rep_min: ex.rep_min ?? ex.reps,
        rep_max: ex.rep_max ?? ex.reps,
        max_load: ex.max_load === null || ex.max_load === undefined ? null : Number(ex.max_load),
        equipment: ex.equipment ?? null,
        weight_increment: Number(ex.weight_increment ?? 0),
        is_compound: !!ex.is_compound,
        active_technique: ex.active_technique ?? null,
      },
      last,
      equipment,
      deload,
    );

    if (suggestion.weight !== Number(ex.current_weight) || suggestion.technique !== (ex.active_technique ?? null)) {
      await supabase
        .from('exercises')
        .update({ current_weight: suggestion.weight, active_technique: suggestion.technique })
        .eq('id', ex.id);
    }

    plan[ex.id] = { last, lastDate, suggestion };
    patched.push({
      ...ex,
      current_weight: suggestion.weight,
      active_technique: suggestion.technique,
      sets: suggestion.sets,
    });
  }
  return { exercises: patched, plan };
}
