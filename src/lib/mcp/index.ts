import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listExercisesTool from "./tools/list-exercises";
import listWorkoutLogsTool from "./tools/list-workout-logs";
import listRoutinesTool from "./tools/list-routines";
import recordWorkoutSetTool from "./tools/record-workout-set";

const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "muscle-forge",
  title: "Muscle Forge",
  version: "1.1.0",
  instructions: "Access the signed-in user's training data. Use list_exercises to find exercise IDs, list_routines for weekly plans, and list_workout_logs for history. Use record_workout_set once per actually completed set only when the user explicitly requests saving it. Ask for missing exercise, actual weight/reps, completion date and timezone; never record a suggested or planned workout. Use null for unknown RIR/technique. All weights are in pounds. Generate a unique log_id per set and reuse it unchanged on retries. Only report recording after a successful tool result; existing logs and exercise defaults cannot be edited by these tools.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    resource: "https://c--a0d1dec5-056d-4b56-821f-f25df07c9516-prod.lovable.cloud/functions/v1/mcp",
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [listExercisesTool, listWorkoutLogsTool, listRoutinesTool, recordWorkoutSetTool],
});
