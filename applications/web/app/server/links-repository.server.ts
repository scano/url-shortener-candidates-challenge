import type { UrlRepository } from "@url-shortener/engine";
import { db } from "./prisma.server";
import { isPrismaError, PrismaErrorCode } from "./prisma-errors.server";

export const links: UrlRepository = {
  async insertIfAbsent(code, destination) {
    try {
      await db.shortLink.create({ data: { code, destination } });
      return true;
    } catch (error) {
      // The short code is the only unique key on ShortLink.
      if (isPrismaError(error, PrismaErrorCode.UNIQUE_CONSTRAINT)) {
        return false;
      }
      throw error;
    }
  },

  async recordClick(code) {
    try {
      const link = await db.shortLink.update({
        where: { code },
        data: { clicks: { increment: 1 }, lastClickedAt: new Date() },
        select: { destination: true },
      });
      return link.destination;
    } catch (error) {
      if (isPrismaError(error, PrismaErrorCode.RECORD_NOT_FOUND)) {
        return undefined;
      }
      throw error;
    }
  },

  async overview(limit) {
    const [recentLinks, totals] = await db.$transaction([
      db.shortLink.findMany({
        orderBy: [{ createdAt: "desc" }, { code: "desc" }],
        take: limit,
      }),
      db.shortLink.aggregate({ _count: true, _sum: { clicks: true } }),
    ]);
    return {
      recentLinks,
      totalLinks: totals._count,
      totalClicks: totals._sum.clicks ?? 0,
    };
  },
};
