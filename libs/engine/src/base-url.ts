export const baseUrl = process.env.PUBLIC_URL;

export function buildShortUrl(code = ""): string {
  return `${baseUrl}/s/${code}`;
}
