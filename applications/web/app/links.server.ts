import type { UrlRepository } from "@url-shortener/engine";

const destinations = new Map<string, string>();

export const links: UrlRepository = {
  async insertIfAbsent(code, destination) {
    if (destinations.has(code)) return false;
    destinations.set(code, destination);
    return true;
  },
  async find(code) {
    return destinations.get(code);
  },
};
