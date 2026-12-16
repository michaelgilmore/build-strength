import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import type { ToolContext } from "@lovable.dev/mcp-js";
import tool, { recordingInput } from "./record-workout-set";

const mocks = vi.hoisted(() => ({ factory: vi.fn() }));
vi.mock("../supabase", () => ({ supabaseForUser: mocks.factory }));

const input = {
  confirmed: true as const, log_id: "a66a4096-f1ac-4f78-9a5f-f33e7aac3650",
  exercise_id: "cb08471a-fcbd-4ce2-aa60-6c55dff08faf", set_number: 1,
  weight_lbs: 100, reps: 8, rir: 2, technique: null,
  completed_at: "2026-12-16T13:00:00-05:00",
};
const ctx = { isAuthenticated: () => true, getUserId: () => "caller" } as ToolContext;
let records: Record<string, any>[];
let exercise: Record<string, any> | null;
let failure: boolean;
let writes: number;
let filters: [string, unknown][];

beforeEach(() => {
  mocks.factory.mockClear();
  records = []; writes = 0; failure = false; filters = [];
  exercise = { id: input.exercise_id, name: "Bench press", workout_type: "manual" };
  mocks.factory.mockImplementation(() => ({
    from(table: string) {
      let pending: Record<string, any> | undefined;
      const chain = {
        select: () => chain,
        eq: (key: string, value: unknown) => { filters.push([key, value]); return chain; },
        maybeSingle: async () => ({ data: table === "exercises" ? exercise : records.find(r => r.id === input.log_id && r.user_id === "caller") ?? null, error: null }),
        insert: (row: Record<string, any>) => { pending = row; return chain; },
        single: async () => {
          writes++;
          if (failure) return { data: null, error: { message: "Permission denied", code: "42501" } };
          records.push(pending!);
          return { data: pending, error: null };
        },
      };
      return chain;
    },
  }));
});

describe("MCP completed-set recording", () => {
  it("requires explicit confirmation and rejects invalid weights, reps, RIR and timestamps", () => {
    const schema = z.object(recordingInput).strict();
    expect(schema.safeParse(input).success).toBe(true);
    for (const invalid of [{ confirmed: false }, { weight_lbs: -1 }, { reps: 1.5 }, { rir: 5 }, { completed_at: "yesterday" }, { user_id: "someone-else" }]) {
      expect(schema.safeParse({ ...input, ...invalid }).success).toBe(false);
    }
  });
  it("writes the caller's set with pounds, actual effort, timestamp and library name", async () => {
    const result = await tool.handler(input, ctx);
    expect(records[0]).toMatchObject({ user_id: "caller", exercise_name: "Bench press", weight_used: 100, reps: 8, rir: 2, technique: null, completed_at: input.completed_at });
    expect(filters).toContainEqual(["user_id", "caller"]);
    expect(result.content).toHaveLength(2);
    const block = result.content[1];
    expect(block.type).toBe("text");
    if (block.type !== "text") throw new Error("Expected JSON text");
    expect(JSON.parse(block.text)).toEqual({ id: input.log_id, date: input.completed_at, exercise: "Bench press", set: 1, weight_lbs: 100, reps: 8, rir: 2, already_recorded: false });
    expect(result.structuredContent).toMatchObject({ set: { exercise_id: input.exercise_id, technique: null } });
  });
  it("does not duplicate a retried set", async () => {
    await tool.handler(input, ctx);
    const result = await tool.handler(input, ctx);
    expect(writes).toBe(1);
    expect(result.structuredContent).toMatchObject({ already_recorded: true });
  });
  it("never overwrites a different existing set", async () => {
    await tool.handler(input, ctx);
    await expect(tool.handler({ ...input, reps: 10 }, ctx)).rejects.toThrow("different details");
    expect(records[0].reps).toBe(8);
    expect(writes).toBe(1);
  });
  it("rejects signed-out requests before reading or writing", async () => {
    await expect(tool.handler(input, { ...ctx, isAuthenticated: () => false } as ToolContext)).rejects.toThrow("Sign in");
    expect(mocks.factory).not.toHaveBeenCalled();
  });
  it("rejects exercises not found in the caller's library", async () => {
    exercise = null;
    await expect(tool.handler(input, ctx)).rejects.toThrow("your own library");
    expect(writes).toBe(0);
  });
  it("allows zero reps for timed sets but not manual sets", async () => {
    await expect(tool.handler({ ...input, reps: 0 }, ctx)).rejects.toThrow("at least one");
    exercise!.workout_type = "timed";
    await tool.handler({ ...input, reps: 0, rir: null }, ctx);
    expect(records[0]).toMatchObject({ reps: 0, rir: null, workout_type: "timed" });
  });
  it("reports insert failures instead of claiming the set was recorded", async () => {
    failure = true;
    await expect(tool.handler(input, ctx)).rejects.toThrow("Could not record set");
    expect(records).toHaveLength(0);
  });
});