import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lf-roles-"));
process.env.DB_PATH = path.join(dir, "test.db");
delete process.env.DATABASE_URL;
delete process.env.POSTGRES_URL;

let db: typeof import("../lib/db");
beforeAll(async () => {
  db = await import("../lib/db");
});
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

describe("student or professor", () => {
  it("starts unchosen, then records the choice and allows switching", async () => {
    const u = await db.upsertUser("new@uw.edu", "New Person");
    expect(u.role_chosen_at).toBeNull();
    expect(u.kind).toBe("student");

    await db.setUserKind(u.id, "professor");
    const p = (await db.getUser(u.id))!;
    expect(p.kind).toBe("professor");
    expect(typeof p.role_chosen_at).toBe("number");

    await db.setUserKind(u.id, "student");
    expect((await db.getUser(u.id))!.kind).toBe("student");
  });
  it("signing in again keeps the choice", async () => {
    const u = await db.upsertUser("keep@uw.edu", "Keep");
    await db.setUserKind(u.id, "professor");
    const again = await db.upsertUser("keep@uw.edu", "");
    expect(again.kind).toBe("professor");
    expect(again.role_chosen_at).not.toBeNull();
  });
});
