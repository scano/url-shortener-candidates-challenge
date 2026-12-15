import { Prisma } from "@prisma/client";
import type { UrlRepository } from "@url-shortener/engine";
import { db } from "./db.server";

export const links: UrlRepository = {
  async insertIfAbsent(code, destination) {
    try {
      await db.shortLink.create({ data: { code, destination } });
      return true;
    } catch (error) {
      // The short code is the only unique key on ShortLink.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        return false;
      }
      throw error;
    }
  },

  async find(code) {
    const link = await db.shortLink.findUnique({
      where: { code },
      select: { destination: true },
    });
    return link?.destination;
  },
};
