import { testDb } from "./test-database";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const origin = "https://short.example";
const destination = "https://example.org/profile?q=1#about";

beforeEach(async () => {
  await testDb.shortLink.deleteMany();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function submit(url: string) {
  // The starter reads PUBLIC_URL when the engine module loads.
  vi.stubEnv("PUBLIC_URL", origin);
  const { action } = await import("../app/routes/_index");
  const request = new Request(origin, {
    method: "POST",
    body: new URLSearchParams({ url }),
  });
  return action({ request, params: {}, context: {}, unstable_pattern: "/" });
}

async function createLink(input: string) {
  const { data } = await submit(input);
  if (!data.success) throw new Error(data.error);
  return data.shortenedUrl;
}

async function visit(link: string) {
  const { loader } = await import("../app/routes/s.$code");
  const code = new URL(link).pathname.slice("/s/".length);
  return loader({
    request: new Request(link),
    params: { code },
    context: {},
    unstable_pattern: "/s/:code",
  });
}

it("creates a short link under the configured public origin", async () => {
  expect((await submit(destination)).data).toEqual({
    success: true,
    shortenedUrl: expect.stringMatching(/^https:\/\/short\.example\/s\/[^/?#]+$/),
  });
});

it("redirects with HTTP 302 and preserves the query and fragment", async () => {
  const shortenedUrl = await createLink(destination);
  const response = await visit(shortenedUrl);
  expect(response.status).toBe(302);
  expect(response.headers.get("Location")).toBe(destination);
});

it("reports an error for an empty URL", async () => {
  expect(await submit("")).toMatchObject({
    init: { status: 400 },
    data: { success: false, error: "URL is required" },
  });
});

it("returns HTTP 404 for an unknown code", async () => {
  await expect(visit(origin + "/s/missing")).rejects.toMatchObject({
    status: 404,
  });
});

it("offers a retry when all generated codes are taken", async () => {
  const { links } = await import("../app/server/links-repository.server");
  vi.spyOn(links, "insertIfAbsent").mockResolvedValue(false);
  expect(await submit(destination)).toMatchObject({
    init: { status: 503 },
    data: { success: false, error: "Could not create a unique short link. Please try again." },
  });
});

it.each([
  "   ",
  "example.org",
  "/relative",
  "https://",
  "https:///missing-host",
  "ftp://example.org",
  "javascript:alert(1)",
  "https://user:password@example.org",
  origin + "/s/existing",
  origin + "/S/existing?query=1",
  "https://example.org/".padEnd(2049, "a"),
])("rejects invalid input without writing (case %#)", async (input) => {
  const { links } = await import("../app/server/links-repository.server");
  const insert = vi.spyOn(links, "insertIfAbsent");
  const result = await submit(input);
  expect(insert).not.toHaveBeenCalled();
  expect(result).toMatchObject({
    init: { status: 400 },
    data: { success: false, error: expect.any(String) },
  });
});

it("accepts a trimmed HTTP URL at the length limit on another origin", async () => {
  const target = "http://example.org/s/".padEnd(2048, "a");
  const link = await createLink(" " + target + " ");
  expect((await visit(link)).headers.get("Location")).toBe(target);
});

it("limits creation attempts for one minute without blocking redirects", async () => {
  const clock = vi.spyOn(Date, "now").mockReturnValue(0);
  const link = await createLink(destination);
  for (let attempt = 2; attempt <= 30; attempt++) {
    expect((await submit("invalid")).init?.status).toBe(400);
  }

  clock.mockReturnValue(59_500);
  const { links } = await import("../app/server/links-repository.server");
  const insert = vi.spyOn(links, "insertIfAbsent");
  expect(await submit(destination)).toMatchObject({
    data: { success: false, error: expect.any(String) },
    init: { status: 429, headers: { "Retry-After": "1" } },
  });
  expect(insert).not.toHaveBeenCalled();
  expect((await visit(link)).headers.get("Location")).toBe(destination);

  clock.mockReturnValue(60_000);
  await createLink(destination);
  expect(insert).toHaveBeenCalledOnce();
});

it("resolves a saved link after reloading the server modules", async () => {
  const link = await createLink(destination);
  await testDb.$disconnect();
  vi.resetModules();
  const response = await visit(link);
  expect(response.status).toBe(302);
  expect(response.headers.get("Location")).toBe(destination);
});

it("counts 20 concurrent redirects without losing visits", async () => {
  const link = await createLink(destination);
  const code = new URL(link).pathname.slice("/s/".length);
  const stored = () => testDb.shortLink.findUniqueOrThrow({ where: { code } });
  expect(await stored()).toMatchObject({ clicks: 0, lastClickedAt: null });

  const start = Date.now();
  const responses = await Promise.all(Array.from({ length: 20 }, () => visit(link)));
  for (const response of responses) {
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe(destination);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  }

  const result = await stored();
  expect(result.clicks).toBe(20);
  expect(result.lastClickedAt?.getTime()).toBeGreaterThanOrEqual(start);

  await expect(visit(origin + "/s/missing")).rejects.toMatchObject({ status: 404 });
  expect(await stored()).toEqual(result);
});

it("lists the latest 10 links while counting clicks across the entire collection", async () => {
  vi.stubEnv("PUBLIC_URL", origin);
  const { loader } = await import("../app/routes/_index");
  const empty = await loader();
  expect(empty).toMatchObject({ recentLinks: [], totalLinks: 0, totalClicks: 0 });

  await testDb.shortLink.createMany({
    data: Array.from({ length: 51 }, (_, index) => ({
      code: "link" + index,
      destination,
      createdAt: new Date(2026, 0, 1, 0, 0, index),
      clicks: index === 0 ? 3 : 1,
    })),
  });

  const overview = await loader();
  expect(overview.recentLinks).toHaveLength(10);
  expect(overview.recentLinks[0]).toMatchObject({
    code: "link50",
    shortenedUrl: origin + "/s/link50",
    destination,
    clicks: 1,
  });
  expect(overview.recentLinks[9].code).toBe("link41");
  expect(overview.totalLinks).toBe(51);
  expect(overview.totalClicks).toBe(53);

  await expect(visit(origin + "/s/missing")).rejects.toMatchObject({ status: 404 });
  expect(await loader()).toEqual(overview);

  await visit(overview.recentLinks[0].shortenedUrl);
  const refreshed = await loader();
  expect(refreshed.recentLinks[0].clicks).toBe(2);
  expect(refreshed.totalClicks).toBe(54);
});
