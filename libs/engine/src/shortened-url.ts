import { customAlphabet } from "nanoid";

const generateShortCode = customAlphabet(
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  8,
);
const maxAttempts = 5;

export interface ShortLink {
  code: string;
  destination: string;
  createdAt: Date;
  clicks: number;
  lastClickedAt: Date | null;
}

export interface UrlRepository {
  /** Insert atomically. Return false only if the code is already taken. */
  insertIfAbsent(code: string, destination: string): Promise<boolean>;
  /** Count a successful resolution and return its destination in one write. */
  recordClick(code: string): Promise<string | undefined>;
  overview(limit: number): Promise<{
    recentLinks: ShortLink[];
    totalLinks: number;
    totalClicks: number;
  }>;
}

export async function shortenUrl(
  destination: string,
  repository: Pick<UrlRepository, "insertIfAbsent">,
  generateCode = generateShortCode,
): Promise<string | null> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const code = generateCode();
    if (await repository.insertIfAbsent(code, destination)) return code;
  }
  return null;
}
