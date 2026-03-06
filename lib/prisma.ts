import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { mkdirSync } from "node:fs";
import path from "node:path";

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

type DatabaseProvider = "sqlite" | "postgresql";

function inferDatabaseProvider(databaseUrl: string): DatabaseProvider {
  if (databaseUrl.startsWith("file:") || databaseUrl === ":memory:") {
    return "sqlite";
  }

  if (databaseUrl.startsWith("postgresql:") || databaseUrl.startsWith("postgres:")) {
    return "postgresql";
  }

  throw new Error(`Unsupported DATABASE_URL: ${databaseUrl}`);
}
function resolveSqlitePath(databaseUrl: string) {
  const filePath = databaseUrl.replace(/^file:/, "");

  if (filePath === ":memory:") {
    return filePath;
  }

  return path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
}

function ensureSqliteDirectory(databaseUrl: string) {
  const resolvedPath = resolveSqlitePath(databaseUrl);

  if (resolvedPath === ":memory:") {
    return;
  }

  mkdirSync(path.dirname(resolvedPath), {
    recursive: true,
  });
}

const databaseUrl = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
const databaseProvider = inferDatabaseProvider(databaseUrl);

function createPrismaClient() {
  if (databaseProvider === "sqlite") {
    ensureSqliteDirectory(databaseUrl);

    return new PrismaClient({
      adapter: new PrismaBetterSqlite3({
        url: databaseUrl,
      }),
      log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
    });
  }

  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString: databaseUrl,
    }),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

export const prisma =
  globalForPrisma.prisma ??
  createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
