import { customAlphabet } from "nanoid";

const generateShortCode = customAlphabet(
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  8,
);
const maxAttempts = 5;

export interface UrlRepository {
  /** Insert atomically. Return false only if the code is already taken. */
  insertIfAbsent(code: string, destination: string): Promise<boolean>;
  find(code: string): Promise<string | undefined>;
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
