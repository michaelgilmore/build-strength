import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listExercisesTool from "./tools/list-exercises";
import listWorkoutLogsTool from "./tools/list-workout-logs";
import listRoutinesTool from "./tools/list-routines";

const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "muscle-forge",
  title: "Muscle Forge",
  version: "1.0.0",
  instructions: "Read-only access to the signed-in user's Muscle Forge training data. Use list_exercises to find exercise IDs, list_routines for weekly plans, and list_workout_logs for completed sets and progress. All weights are stored and returned in pounds. Never claim to have changed training data; these tools only read it.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    resource: "https://c--a0d1dec5-056d-4b56-821f-f25df07c9516-prod.lovable.cloud/functions/v1/mcp",
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [listExercisesTool, listWorkoutLogsTool, listRoutinesTool],
});
