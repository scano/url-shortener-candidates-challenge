import type { UrlRepository } from "@url-shortener/engine";

const destinations = new Map<string, string>();

export const links: UrlRepository = {
  async save(code, destination) {
    destinations.set(code, destination);
  },
  async find(code) {
    return destinations.get(code);
  },
};
