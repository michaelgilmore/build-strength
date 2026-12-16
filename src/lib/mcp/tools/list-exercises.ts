import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_exercises",
  title: "List exercises",
  description: "List exercises in the signed-in user's Muscle Forge library, including targets, muscles, equipment and video links.",
  inputSchema: {
    search: z.string().max(100).optional().describe("Optional case-insensitive exercise name filter."),
    limit: z.number().int().min(1).max(100).default(50).describe("Maximum exercises to return, from 1 to 100."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ search, limit }, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Sign in with Muscle Forge to read exercises.");
    const userId = ctx.getUserId();
    if (!userId) throw new ToolError("The signed-in user could not be identified.");
    const supabase = supabaseForUser(ctx);
    let query = supabase
      .from("exercises")
      .select("id, name, sets, reps, rep_min, rep_max, current_weight, weight_increment, workout_type, duration_seconds, rest_seconds, equipment, max_load, active_technique, muscles, notes, form_cues, video_url")
      .eq("user_id", userId)
      .order("name")
      .limit(limit);
    if (search) query = query.ilike("name", `%${search.replace(/%/g, "\\%").replace(/_/g, "\\_")}%`);
    const { data, error } = await query;
    if (error) throw new ToolError(`Could not read exercises: ${error.message}`);
    const exercises = (data ?? []).map((exercise) => ({
      id: exercise.id,
      name: exercise.name,
      sets: exercise.sets,
      reps: exercise.reps,
      rep_min: exercise.rep_min,
      rep_max: exercise.rep_max,
      current_weight_lbs: Number(exercise.current_weight),
      weight_increment_lbs: Number(exercise.weight_increment),
      workout_type: exercise.workout_type,
      duration_seconds: exercise.duration_seconds,
      rest_seconds: exercise.rest_seconds,
      equipment: exercise.equipment,
      max_load_lbs: exercise.max_load === null ? null : Number(exercise.max_load),
      active_technique: exercise.active_technique,
      muscles: exercise.muscles ?? [],
      notes: exercise.notes,
      form_cues: exercise.form_cues ?? [],
      video_url: exercise.video_url,
    }));
    return {
      content: [
        { type: "text", text: `Found ${exercises.length} exercise${exercises.length === 1 ? "" : "s"}. Weights are in pounds.` },
        { type: "text", text: JSON.stringify(exercises.map((exercise) => ({
          id: exercise.id, name: exercise.name, sets: exercise.sets, reps: exercise.reps,
          weight_lbs: exercise.current_weight_lbs, type: exercise.workout_type,
          muscles: exercise.muscles, video_url: exercise.video_url,
        }))) },
      ],
      structuredContent: { exercises },
    };
  },
});
