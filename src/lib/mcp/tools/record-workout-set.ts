import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export const recordingInput = {
  confirmed: z.literal(true).describe("Only true after the user explicitly asks to save these completed set details. Never record planned sets."),
  log_id: z.string().uuid().describe("Generate a UUID for this completed set. Reuse it with identical details on retries to avoid duplicates."),
  exercise_id: z.string().uuid().describe("An exercise ID from list_exercises belonging to the signed-in user."),
  set_number: z.number().int().min(1).max(1000),
  weight_lbs: z.number().finite().min(0).max(10000).describe("Actual weight in pounds; convert kilograms to pounds before calling. Use zero for unweighted sets."),
  reps: z.number().int().min(0).max(10000).describe("Actual completed reps. Zero is allowed for timed sets."),
  rir: z.number().int().min(0).max(4).nullable().describe("Actual reps in reserve, 0–4; null if the user does not know. Do not guess."),
  technique: z.enum(["more_reps", "slow_eccentric", "pause", "one_and_half", "single_limb", "rest_pause", "mechanical_drop"]).nullable().describe("Technique actually used, or null for standard/unknown. Do not assume the current technique was used."),
  completed_at: z.string().datetime({ offset: true }).describe("Actual completion timestamp with timezone, e.g. 2026-12-16T13:00:00-05:00. Ask when the workout date or timezone is unclear."),
};

const columns = "id, user_id, exercise_id, exercise_name, set_number, weight_used, reps, rir, technique, workout_type, completed_at";

export default defineTool({
  name: "record_workout_set",
  title: "Record a completed workout set",
  description: "Save one actually completed set to the signed-in user's workout log, visible in Log and Analytics. Call once per set for a full workout, only after the user requests recording. Reuse log_id on retries. Does not edit exercise defaults or existing logs.",
  inputSchema: recordingInput,
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  handler: async (input, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Sign in to record a workout set.");
    const userId = ctx.getUserId();
    if (!userId) throw new ToolError("The signed-in user could not be identified.");
    const db = await supabaseForUser(ctx);
    const { data: exercise, error: exerciseError } = await db.from("exercises")
      .select("id, name, workout_type").eq("id", input.exercise_id).eq("user_id", userId).maybeSingle();
    if (exerciseError) throw new ToolError(`Could not read exercise: ${exerciseError.message}`);
    if (!exercise) throw new ToolError("Choose an exercise from your own library using list_exercises.");
    if (exercise.workout_type !== "timed" && input.reps === 0) throw new ToolError("A manual set must have at least one completed rep.");

    const findExisting = () => db.from("workout_logs").select(columns).eq("id", input.log_id).eq("user_id", userId).maybeSingle();
    let { data: saved, error: readError } = await findExisting();
    if (readError) throw new ToolError(`Could not check the set: ${readError.message}`);
    let alreadyRecorded = !!saved;
    if (!saved) {
      const result = await db.from("workout_logs").insert({
        id: input.log_id, user_id: userId, exercise_id: exercise.id, exercise_name: exercise.name,
        set_number: input.set_number, weight_used: input.weight_lbs, reps: input.reps,
        rir: input.rir, technique: input.technique, workout_type: exercise.workout_type,
        completed_at: input.completed_at, difficulty_feedback: "neutral",
      }).select(columns).single();
      if (result.error?.code === "23505") {
        const retry = await findExisting();
        if (retry.error || !retry.data) throw new ToolError("This log ID is unavailable. Generate a new ID for this set.");
        saved = retry.data;
        alreadyRecorded = true;
      } else {
        if (result.error) throw new ToolError(`Could not record set: ${result.error.message}`);
        saved = result.data;
      }
    }
    if (!saved) throw new ToolError("The set was not saved. Please retry with the same log ID.");
    if (saved.exercise_id !== input.exercise_id || saved.set_number !== input.set_number ||
      Number(saved.weight_used) !== input.weight_lbs || saved.reps !== input.reps ||
      saved.rir !== input.rir || saved.technique !== input.technique ||
      Date.parse(saved.completed_at) !== Date.parse(input.completed_at)) {
      throw new ToolError("This log ID already records different details. Existing sets are not changed; use a new ID for a different completed set.");
    }
    return {
      content: [
        { type: "text", text: `${alreadyRecorded ? "Already recorded" : "Recorded"}: ${saved.exercise_name}, set ${saved.set_number}, ${saved.weight_used} lbs × ${saved.reps} reps. Saved in your workout history.` },
        { type: "text", text: JSON.stringify({
          id: saved.id, date: saved.completed_at, exercise: saved.exercise_name,
          set: saved.set_number, weight_lbs: Number(saved.weight_used), reps: saved.reps,
          rir: saved.rir, already_recorded: alreadyRecorded,
        }) },
      ],
      structuredContent: { already_recorded: alreadyRecorded, set: {
        id: saved.id, exercise_id: saved.exercise_id, exercise_name: saved.exercise_name,
        set_number: saved.set_number, weight_lbs: Number(saved.weight_used), reps: saved.reps,
        rir: saved.rir, technique: saved.technique, workout_type: saved.workout_type, completed_at: saved.completed_at,
      } },
    };
  },
});