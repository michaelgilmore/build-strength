import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_routines",
  title: "List weekly routines",
  description: "Read the signed-in user's routines and each day's ordered exercises, supersets and core circuits.",
  inputSchema: {
    active_only: z.boolean().default(false).describe("When true, return only the currently active routine."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ active_only }, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Sign in with Muscle Forge to read routines.");
    const userId = ctx.getUserId();
    if (!userId) throw new ToolError("The signed-in user could not be identified.");
    const supabase = supabaseForUser(ctx);
    let query = supabase
      .from("routines")
      .select("id, name, is_active, routine_days(day_of_week, exercise_order, superset_group, circuit, exercises(id, name, sets, reps, rep_min, rep_max, current_weight, workout_type, duration_seconds, rest_seconds, muscles))")
      .eq("user_id", userId)
      .order("name");
    if (active_only) query = query.eq("is_active", true);
    const { data, error } = await query;
    if (error) throw new ToolError(`Could not read routines: ${error.message}`);
    const routines = (data ?? []).map((routine) => ({
      id: routine.id,
      name: routine.name,
      is_active: routine.is_active,
      days: [...(routine.routine_days ?? [])]
        .sort((a, b) => a.day_of_week - b.day_of_week || a.exercise_order - b.exercise_order)
        .map((day) => {
          const related: any = Array.isArray(day.exercises) ? day.exercises[0] : day.exercises;
          return {
            day_of_week: day.day_of_week,
            exercise_order: day.exercise_order,
            superset_group: day.superset_group,
            circuit: day.circuit,
            exercise: related ? {
              id: related.id,
              name: related.name,
              sets: related.sets,
              reps: related.reps,
              rep_min: related.rep_min,
              rep_max: related.rep_max,
              current_weight_lbs: Number(related.current_weight),
              workout_type: related.workout_type,
              duration_seconds: related.duration_seconds,
              rest_seconds: related.rest_seconds,
              muscles: related.muscles ?? [],
            } : null,
          };
        }),
    }));
    return {
      content: [
        { type: "text", text: `Found ${routines.length} routine${routines.length === 1 ? "" : "s"}. Days use 0 for Sunday through 6 for Saturday; weights are in pounds.` },
        { type: "text", text: JSON.stringify(routines.map((routine) => ({
          id: routine.id, name: routine.name, active: routine.is_active,
          days: routine.days.map((day) => ({
            day: day.day_of_week, order: day.exercise_order,
            superset: day.superset_group, circuit: day.circuit,
            exercise: day.exercise ? {
              id: day.exercise.id, name: day.exercise.name, sets: day.exercise.sets,
              reps: day.exercise.reps, weight_lbs: day.exercise.current_weight_lbs,
            } : null,
          })),
        }))) },
      ],
      structuredContent: { routines },
    };
  },
});
