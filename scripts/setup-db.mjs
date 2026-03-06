import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";

const databaseUrl = process.env.DATABASE_URL || "file:./prisma/dev.db";
const adminName = process.env.ADMIN_BOOTSTRAP_NAME || "Aspond Admin";
const adminEmail = (process.env.ADMIN_BOOTSTRAP_EMAIL || "admin@aspond.local").toLowerCase();
const adminPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD || "aspond123";

function inferDatabaseProvider(url) {
  if (url.startsWith("file:") || url === ":memory:") {
    return "sqlite";
  }

  if (url.startsWith("postgresql:") || url.startsWith("postgres:")) {
    return "postgresql";
  }

  throw new Error(`Unsupported DATABASE_URL: ${url}`);
}

function resolveSqlitePath(url) {
  const filePath = url.replace(/^file:/, "");

  if (filePath === ":memory:") {
    return filePath;
  }

  return path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
}

function ensureSqliteDirectory(url) {
  const resolvedPath = resolveSqlitePath(url);

  if (resolvedPath === ":memory:") {
    return;
  }

  mkdirSync(path.dirname(resolvedPath), {
    recursive: true,
  });
}

function createPrismaClient(url, provider) {
  if (provider === "sqlite") {
    return new PrismaClient({
      adapter: new PrismaBetterSqlite3({
        url,
      }),
    });
  }

  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString: url,
    }),
  });
}

const databaseProvider = inferDatabaseProvider(databaseUrl);

if (databaseProvider === "sqlite") {
  ensureSqliteDirectory(databaseUrl);
}

console.log("Syncing database schema…");
execFileSync(path.resolve(process.cwd(), "node_modules/.bin/prisma"), ["db", "push"], {
  stdio: "inherit",
  env: {
    ...process.env,
    DATABASE_URL: databaseUrl,
  },
});

const prisma = createPrismaClient(databaseUrl, databaseProvider);
const passwordHash = await hash(adminPassword, 12);

await prisma.adminUser.upsert({
  where: {
    email: adminEmail,
  },
  update: {
    name: adminName,
    passwordHash,
  },
  create: {
    name: adminName,
    email: adminEmail,
    passwordHash,
  },
});

await prisma.$disconnect();

console.log(`Databasen er klar for ${databaseProvider}.`);
