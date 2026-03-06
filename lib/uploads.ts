import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const allowedMimeTypes = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

function slugifyFileName(fileName: string) {
  return fileName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export async function saveImageFile(file: File) {
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Vel eit bilete som skal lastast opp.");
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("Biletet er for stort. Maks storleik er 5 MB.");
  }

  const extension = allowedMimeTypes.get(file.type);

  if (!extension) {
    throw new Error("Berre JPEG, PNG, WEBP og GIF er tillatne.");
  }

  const baseName = slugifyFileName(file.name.replace(/\.[^.]+$/, "")) || "aspond-bilete";
  const fileName = `${Date.now()}-${randomUUID()}-${baseName}.${extension}`;
  const filePath = path.join(UPLOAD_DIR, fileName);

  await mkdir(UPLOAD_DIR, {
    recursive: true,
  });

  await writeFile(filePath, Buffer.from(await file.arrayBuffer()));

  return `/uploads/${fileName}`;
}

export async function removeStoredImage(src: string) {
  if (!src.startsWith("/uploads/")) {
    return;
  }

  const absolutePath = path.join(process.cwd(), "public", src.replace(/^\//, ""));

  await rm(absolutePath, {
    force: true,
  });
}
