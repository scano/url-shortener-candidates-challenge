import { afterEach, expect, it, vi } from "vitest";

const origin = "https://short.example";
const destination = "https://example.org/profile?q=1#about";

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
  const { shortenedUrl } = await submit(destination);
  expect(shortenedUrl).toMatch(/^https:\/\/short\.example\/s\/[^/?#]+$/);
});

it("redirects with HTTP 302 and preserves the query and fragment", async () => {
  const { shortenedUrl } = await submit(destination);
  if (!shortenedUrl) throw new Error("Expected a short link");
  const response = await visit(shortenedUrl);
  expect(response.status).toBe(302);
  expect(response.headers.get("Location")).toBe(destination);
});

it("reports an error for an empty URL", async () => {
  expect(await submit("")).toEqual({ error: "URL is required" });
});

it("returns HTTP 404 for an unknown code", async () => {
  await expect(visit(origin + "/s/missing")).rejects.toMatchObject({
    status: 404,
  });
});

it("offers a retry when all generated codes are taken", async () => {
  const { links } = await import("../app/links.server");
  vi.spyOn(links, "insertIfAbsent").mockResolvedValue(false);
  expect(await submit(destination)).toEqual({
    error: "Could not create a unique short link. Please try again.",
  });
});
