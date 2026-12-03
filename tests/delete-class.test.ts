import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// SQLite by default; set TEST_DATABASE_URL to run the same checks on Postgres (which enforces foreign keys).
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lf-del-"));
process.env.DB_PATH = path.join(dir, "test.db");
delete process.env.POSTGRES_URL;
if (process.env.TEST_DATABASE_URL) process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
else delete process.env.DATABASE_URL;

let db: typeof import("../lib/db");
beforeAll(async () => {
  db = await import("../lib/db");
});
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

async function classWithData(prof: number, student: number, name: string) {
  const c = await db.createClass(name, "Fall 2026", prof);
  await db.addMembership(c.id, student, "student");
  const s = await db.createSession("Recursion", name, Date.now(), { classId: c.id, createdBy: prof });
  await db.addTranscript(s.id, [{ start_ms: 0, end_ms: 4000, text: "Base cases stop the recursion." }]);
  const { event } = await db.recordLost(s.id, db.userActorId(student), 2000);
  await db.addChatMessage({ session_id: s.id, event_id: event.id, device_id: db.userActorId(student), role: "user", kind: "text", t_ms: 2100, content: "why?" });
  return { c, s };
}

describe("deleting a class", () => {
  it("removes the class and everything in it, and leaves other classes alone", async () => {
    const prof = await db.upsertUser(`prof${Date.now()}@uw.edu`, "Prof");
    const ana = await db.upsertUser(`ana${Date.now()}@uw.edu`, "Ana");
    const gone = await classWithData(prof.id, ana.id, "CSE 143");
    const kept = await classWithData(prof.id, ana.id, "CSE 373");

    await db.deleteClass(gone.c.id);

    expect(await db.getClassById(gone.c.id)).toBeUndefined();
    expect(await db.getSession(gone.s.code)).toBeUndefined();
    expect((await db.classesForUser(ana.id)).map((c) => c.id)).toEqual([kept.c.id]);
    expect(await db.getClassById(kept.c.id)).toBeDefined();
    expect(await db.getSession(kept.s.code)).toBeDefined();
  });

  it("a student removing a class only takes it off their own list", async () => {
    const prof = await db.upsertUser(`p2${Date.now()}@uw.edu`, "Prof");
    const ana = await db.upsertUser(`a2${Date.now()}@uw.edu`, "Ana");
    const ben = await db.upsertUser(`b2${Date.now()}@uw.edu`, "Ben");
    const { c } = await classWithData(prof.id, ana.id, "MATH 125");
    await db.addMembership(c.id, ben.id, "student");

    await db.removeMembership(c.id, ana.id);
    expect(await db.classesForUser(ana.id)).toEqual([]);
    expect((await db.classesForUser(ben.id)).map((x) => x.id)).toEqual([c.id]);
    expect(await db.getRole(c.id, prof.id)).toBe("instructor");
  });
});
