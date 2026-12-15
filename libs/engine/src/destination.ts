import { baseUrl } from "./base-url";

const maxLength = 2048;

type DestinationResult =
  | { success: true; url: string }
  | { success: false; error: string };

export function parseDestination(value: unknown): DestinationResult {
  if (typeof value !== "string" || !value.trim()) {
    return { success: false, error: "URL is required" };
  }

  const input = value.trim();
  if (input.length > maxLength) {
    return { success: false, error: `Use a URL with at most ${maxLength} characters.` };
  }

  // The URL parser alone also accepts incomplete forms such as https:example.org.
  if (!/^https?:\/\/[^/\\\s]/i.test(input) || !URL.canParse(input)) {
    return { success: false, error: "Enter a valid URL starting with http:// or https://." };
  }

  const url = new URL(input);
  if (url.username || url.password) {
    return { success: false, error: "Remove credentials from the URL." };
  }

  if (baseUrl && url.origin === new URL(baseUrl).origin && /^\/s\//i.test(url.pathname)) {
    return { success: false, error: "This is already a short link." };
  }

  return { success: true, url: url.href };
}
