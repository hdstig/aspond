import Database from "better-sqlite3";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";
import { mkdirSync } from "node:fs";
import path from "node:path";

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

function resolveSqlitePath(databaseUrl: string) {
  const filePath = databaseUrl.replace(/^file:/, "");

  if (filePath === ":memory:") {
    return filePath;
  }

  return path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
}

function ensureSqliteDatabase(databaseUrl: string) {
  const resolvedPath = resolveSqlitePath(databaseUrl);

  if (resolvedPath === ":memory:") {
    return;
  }

  mkdirSync(path.dirname(resolvedPath), {
    recursive: true,
  });

  const db = new Database(resolvedPath);

  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS "AdminUser" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "name" TEXT NOT NULL,
      "email" TEXT NOT NULL UNIQUE,
      "passwordHash" TEXT NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS "Cabin" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "slug" TEXT NOT NULL UNIQUE,
      "name" TEXT NOT NULL,
      "shortDescription" TEXT NOT NULL,
      "description" TEXT NOT NULL,
      "propertyInfo" TEXT NOT NULL,
      "address" TEXT,
      "latitude" REAL NOT NULL,
      "longitude" REAL NOT NULL,
      "yearBuilt" INTEGER,
      "sleeps" INTEGER,
      "areaSqm" INTEGER,
      "isPublished" BOOLEAN NOT NULL DEFAULT 1,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS "CabinImage" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "cabinId" TEXT NOT NULL,
      "src" TEXT NOT NULL,
      "altText" TEXT NOT NULL,
      "caption" TEXT,
      "sortOrder" INTEGER NOT NULL DEFAULT 0,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "CabinImage_cabinId_fkey"
        FOREIGN KEY ("cabinId") REFERENCES "Cabin" ("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE
    );

    CREATE INDEX IF NOT EXISTS "Cabin_isPublished_idx" ON "Cabin" ("isPublished");
    CREATE INDEX IF NOT EXISTS "Cabin_name_idx" ON "Cabin" ("name");
    CREATE INDEX IF NOT EXISTS "CabinImage_cabinId_sortOrder_idx" ON "CabinImage" ("cabinId", "sortOrder");
  `);
  db.close();
}

const databaseUrl = process.env.DATABASE_URL ?? "file:./prisma/dev.db";

ensureSqliteDatabase(databaseUrl);

const adapter = new PrismaBetterSqlite3({
  url: databaseUrl,
});

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
