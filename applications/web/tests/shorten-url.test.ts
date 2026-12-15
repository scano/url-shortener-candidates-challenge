import { testDb } from "./test-database";
import { shortenUrl } from "@url-shortener/engine";
import { expect, it, vi } from "vitest";
import { links } from "../app/links.server";

const original = "https://example.org/first";
const other = "https://example.org/second";

async function storedDestination(code: string) {
  const link = await testDb.shortLink.findUniqueOrThrow({ where: { code } });
  return link.destination;
}

it("preserves the first destination when a generated code is already taken", async () => {
  const generate = vi
    .fn()
    .mockReturnValueOnce("occupied")
    .mockReturnValueOnce("occupied")
    .mockReturnValueOnce("newCode2");

  const first = await shortenUrl(original, links, generate);
  const second = await shortenUrl(other, links, generate);

  expect(first).toBe("occupied");
  expect(await storedDestination("occupied")).toBe(original);
  expect(second).toBe("newCode2");
  expect(await storedDestination("newCode2")).toBe(other);
});

it("generates eight alphanumeric characters by default", async () => {
  const code = await shortenUrl(original, { insertIfAbsent: async () => true });
  expect(code).toMatch(/^[a-zA-Z0-9]{8}$/);
});

it("stops after five collisions", async () => {
  const insertIfAbsent = vi.fn().mockResolvedValue(false);
  const code = await shortenUrl(original, { insertIfAbsent });
  expect(code).toBeNull();
  expect(insertIfAbsent).toHaveBeenCalledTimes(5);
});

it("propagates a storage failure without retrying", async () => {
  const failure = new Error("Storage unavailable");
  const insertIfAbsent = vi.fn().mockRejectedValue(failure);
  await expect(shortenUrl(original, { insertIfAbsent })).rejects.toBe(failure);
  expect(insertIfAbsent).toHaveBeenCalledTimes(1);
});

it("accepts only one concurrent insert for the same code", async () => {
  const results = await Promise.all([
    links.insertIfAbsent("sameCode", original),
    links.insertIfAbsent("sameCode", other),
  ]);
  expect(results.filter(Boolean)).toHaveLength(1);
  const winner = results[0] ? original : other;
  expect(await storedDestination("sameCode")).toBe(winner);
});
