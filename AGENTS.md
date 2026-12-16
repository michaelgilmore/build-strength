# Project rules

- Progression, equipment loads and technique order live in `src/lib/progression.ts` as pure functions; UI never re-implements them. Why: one tested source for what load/reps to suggest.
- Deload, weekly volume, protein target and body maths live in `src/lib/training.ts`. Why: same reason, and each rule has a test beside it.
- The Today screen gets last-session sets and targets from `buildPlan` in `src/lib/todayPlan.ts`, which also saves load steps and technique changes to the exercise row. Why: suggestions are derived from logs, so every path into a workout sees the same target.
- A set's progression credit depends on `workout_logs.rir` and `workout_logs.technique`; always write both when logging a set. Why: the engine compares them with the exercise's active technique to avoid stepping twice.
- The built-in program is data in `src/lib/program.ts`, installed per user by `installProgram` from a button, never on page load. It reuses a user's exercise when a name or alias matches. Why: keep history, avoid duplicates.
- The same lift with a different set/rep scheme on another day is a separate exercise row. Why: sets and rep range are stored per exercise, not per routine day.
- Per-user planner settings (equipment, protein, height, program start) are one row in `training_settings`, read through `useTrainingSettings`. Why: single source for deload week and equipment limits.
- Tests run with `bunx vitest run` (Vitest 3, pinned for Vite 5).
- Exercise demonstration links are optional `exercises.video_url` values; validate with `src/lib/videoLink.ts` before saving or opening. Why: allow external web links without executable schemes.
- App-hosted AI tools are declared in `src/lib/mcp/` with OAuth and caller-scoped database clients; browser-page tools use `useWebMCP` beside their owning screens. Why: external assistants must obey the same signed-in user's data permissions.
- Pin MCP OAuth `resource` to the exact Agent integrations connector URL, retaining the direct auth issuer and caller-scoped permissions. Why: proxy-host discovery must identify the same resource clients connect to.
- MCP recording uses caller-owned exercise IDs and retry-stable log IDs, with explicit completed-set confirmation and actual RIR/technique. Why: prevent cross-user writes, accidental planned-set logs and retry duplicates without changing exercise defaults.
- Every MCP success response includes a summary followed by compact JSON text, alongside full structuredContent. Why: text-only assistant clients must receive useful records without oversized log payloads.
