import { PrismaClient } from "@prisma/client";

// Reuse the connection pool when Vite reloads server modules.
const cache = globalThis as typeof globalThis & { prisma?: PrismaClient };
export const db = cache.prisma ?? new PrismaClient();
if (import.meta.env.DEV) cache.prisma = db;
