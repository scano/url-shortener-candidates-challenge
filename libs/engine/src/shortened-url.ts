export interface UrlRepository {
  save(code: string, destination: string): Promise<void>;
  find(code: string): Promise<string | undefined>;
}

export async function shortenUrl(
  destination: string,
  repository: Pick<UrlRepository, "save">,
  generateCode = generateShortCode,
): Promise<string> {
  const code = generateCode();
  await repository.save(code, destination);
  return code;
}

function generateShortCode(): string {
  const chars = "abc";
  const length = 2;
  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
