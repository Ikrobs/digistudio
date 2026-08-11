import { PrismaClient } from "@prisma/client";

// Prisma Singleton com fallback gracioso caso o banco de dados não esteja rodando
let prismaInstance: PrismaClient | null = null;

try {
  const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };
  prismaInstance =
    globalForPrisma.prisma ??
    new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error"] : ["error"],
    });

  if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prismaInstance;
} catch {
  console.warn("⚠️ Aviso: Prisma Client não inicializado. O servidor funcionará no modo simulação em memória.");
}

export const prisma = prismaInstance!;
