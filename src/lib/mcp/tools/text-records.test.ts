import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ToolContext } from "@lovable.dev/mcp-js";
import listLogs from "./list-workout-logs";
import listExercises from "./list-exercises";
import listRoutines from "./list-routines";

const mock = vi.hoisted(() => ({ rows: [] as any[] }));
vi.mock("../supabase", () => ({ supabaseForUser: () => ({ from: () => {
  const query: any = {
    select: () => query, eq: () => query, order: () => query, limit: () => query,
    then: (resolve: any) => Promise.resolve({ data: mock.rows, error: null }).then(resolve),
  };
  return query;
} }) }));
const ctx = { isAuthenticated: () => true, getUserId: () => "caller" } as ToolContext;
const jsonRecords = (result: any) => {
  expect(result.content).toHaveLength(2);
  expect(result.content[0].type).toBe("text");
  expect(result.content[1].type).toBe("text");
  const text = result.content[1].text;
  const records = JSON.parse(text);
  expect(text).toBe(JSON.stringify(records));
  return records;
};
beforeEach(() => { mock.rows = []; });

describe("MCP compact text records", () => {
  it("includes all 200 log records with only date, exercise, weight, reps and RIR", async () => {
    mock.rows = Array.from({ length: 200 }, (_, i) => ({
      id: `log-${i}`, exercise_id: "exercise-id", exercise_name: "Bench press",
      set_number: i + 1, weight_used: "100", reps: 8, rir: i % 2 ? null : 2,
      technique: "pause", workout_type: "manual", completed_at: "2026-12-16T18:00:00Z",
    }));
    const result = await listLogs.handler({ limit: 200, exercise_id: undefined, from: undefined, to: undefined }, ctx);
    const records = jsonRecords(result);
    expect(records).toHaveLength(200);
    expect(records[0]).toEqual({ date: "2026-12-16T18:00:00Z", exercise: "Bench press", weight_lbs: 100, reps: 8, rir: 2 });
    expect(records[199].rir).toBeNull();
    expect(result.structuredContent).toMatchObject({ sets: [{ id: "log-0", technique: "pause", exercise_id: "exercise-id" }, ...mock.rows.slice(1).map((row) => ({ id: row.id }))] });
  });
  it("includes exercise IDs and targets without lengthy notes or cues", async () => {
    mock.rows = [{ id: "ex-1", name: "Curl", sets: 3, reps: 10, current_weight: "25", workout_type: "manual", muscles: ["Biceps"], video_url: null, notes: "long notes", form_cues: ["long cue"] }];
    const result = await listExercises.handler({ limit: 50, search: undefined }, ctx);
    expect(jsonRecords(result)).toEqual([{ id: "ex-1", name: "Curl", sets: 3, reps: 10, weight_lbs: 25, type: "manual", muscles: ["Biceps"], video_url: null }]);
    expect(result.structuredContent).toMatchObject({ exercises: [{ notes: "long notes", form_cues: ["long cue"] }] });
  });
  it("includes routine days and compact exercise targets in saved order", async () => {
    mock.rows = [{ id: "r-1", name: "Week", is_active: true, routine_days: [{ day_of_week: 1, exercise_order: 0, superset_group: "A", circuit: null, exercises: { id: "ex-1", name: "Curl", sets: 3, reps: 10, current_weight: 25 } }] }];
    const result = await listRoutines.handler({ active_only: false }, ctx);
    expect(jsonRecords(result)).toEqual([{ id: "r-1", name: "Week", active: true, days: [{ day: 1, order: 0, superset: "A", circuit: null, exercise: { id: "ex-1", name: "Curl", sets: 3, reps: 10, weight_lbs: 25 } }] }]);
    expect(result.structuredContent).toMatchObject({ routines: [{ is_active: true, days: [{ day_of_week: 1 }] }] });
  });
  it("returns an empty JSON array for empty lists", async () => {
    expect(jsonRecords(await listLogs.handler({ limit: 200, exercise_id: undefined, from: undefined, to: undefined }, ctx))).toEqual([]);
    expect(jsonRecords(await listExercises.handler({ limit: 50, search: undefined }, ctx))).toEqual([]);
    expect(jsonRecords(await listRoutines.handler({ active_only: false }, ctx))).toEqual([]);
  });
});