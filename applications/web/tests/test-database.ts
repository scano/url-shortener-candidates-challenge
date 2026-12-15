import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, vi } from "vitest";

// Each test file gets an independent SQLite file and the real Prisma adapter.
const directory = mkdtempSync(join(tmpdir(), "shortener-"));
const file = join(directory, "links.db");
export const testDb = new PrismaClient({ datasourceUrl: "file:" + file });

vi.mock("../app/server/prisma.server", () => ({ db: testDb }));

beforeAll(() => {
  const migrations = new URL("../prisma/migrations/", import.meta.url);
  const sqlite = new DatabaseSync(file);
  try {
    const entries = readdirSync(migrations, { withFileTypes: true });
    const names = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
    for (const name of names.sort()) {
      const sql = new URL(name + "/migration.sql", migrations);
      sqlite.exec(readFileSync(sql, "utf8"));
    }
  } finally {
    sqlite.close();
  }
});

afterAll(async () => {
  await testDb.$disconnect();
  rmSync(directory, { recursive: true, force: true });
});
