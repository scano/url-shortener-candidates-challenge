import { baseUrl } from "./base-url";

const maxLength = 2048;

export function parseDestination(value: unknown) {
  if (typeof value !== "string" || !value.trim()) {
    return { error: "URL is required" };
  }

  const input = value.trim();
  if (input.length > maxLength) {
    return { error: `Use a URL with at most ${maxLength} characters.` };
  }

  // The URL parser alone also accepts incomplete forms such as https:example.org.
  if (!/^https?:\/\/[^/\\\s]/i.test(input) || !URL.canParse(input)) {
    return { error: "Enter a valid URL starting with http:// or https://." };
  }

  const url = new URL(input);
  if (url.username || url.password) {
    return { error: "Remove credentials from the URL." };
  }

  if (baseUrl && url.origin === new URL(baseUrl).origin && /^\/s\//i.test(url.pathname)) {
    return { error: "This is already a short link." };
  }

  return { url: url.href };
}
