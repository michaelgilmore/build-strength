import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD.");

export default defineTool({
  name: "list_workout_logs",
  title: "List completed workout sets",
  description: "Read the signed-in user's completed sets, optionally filtered by exercise and date. Use this to discuss progress, volume, reps, RIR and training consistency.",
  inputSchema: {
    exercise_id: z.string().uuid().optional().describe("Optional exercise ID returned by list_exercises."),
    from: date.optional().describe("Optional first date, inclusive, in YYYY-MM-DD format."),
    to: date.optional().describe("Optional last date, inclusive, in YYYY-MM-DD format."),
    limit: z.number().int().min(1).max(200).default(50).describe("Maximum recent sets to return, from 1 to 200."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ exercise_id, from, to, limit }, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Sign in with Muscle Forge to read workout history.");
    const userId = ctx.getUserId();
    if (!userId) throw new ToolError("The signed-in user could not be identified.");
    if (from && to && from > to) throw new ToolError("The from date must not be after the to date.");
    const supabase = supabaseForUser(ctx);
    let query = supabase
      .from("workout_logs")
      .select("id, exercise_id, exercise_name, set_number, weight_used, reps, rir, technique, workout_type, completed_at")
      .eq("user_id", userId)
      .order("completed_at", { ascending: false })
      .limit(limit);
    if (exercise_id) query = query.eq("exercise_id", exercise_id);
    if (from) query = query.gte("completed_at", `${from}T00:00:00.000Z`);
    if (to) query = query.lte("completed_at", `${to}T23:59:59.999Z`);
    const { data, error } = await query;
    if (error) throw new ToolError(`Could not read workout history: ${error.message}`);
    const sets = (data ?? []).map((log) => ({
      id: log.id,
      exercise_id: log.exercise_id,
      exercise_name: log.exercise_name,
      set_number: log.set_number,
      weight_lbs: Number(log.weight_used),
      reps: log.reps,
      rir: log.rir,
      technique: log.technique,
      workout_type: log.workout_type,
      completed_at: log.completed_at,
    }));
    return {
      content: [
        { type: "text", text: `Found ${sets.length} completed set${sets.length === 1 ? "" : "s"}, newest first. Weights are in pounds.` },
        { type: "text", text: JSON.stringify(sets.map((set) => ({
          date: set.completed_at, exercise: set.exercise_name,
          weight_lbs: set.weight_lbs, reps: set.reps, rir: set.rir,
        }))) },
      ],
      structuredContent: { sets },
    };
  },
});
