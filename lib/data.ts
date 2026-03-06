import "server-only";

import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { CabinCard } from "@/lib/types";

const cabinSelect = {
  id: true,
  slug: true,
  name: true,
  shortDescription: true,
  description: true,
  propertyInfo: true,
  address: true,
  latitude: true,
  longitude: true,
  yearBuilt: true,
  sleeps: true,
  areaSqm: true,
  isPublished: true,
  images: {
    orderBy: {
      sortOrder: "asc",
    },
    select: {
      id: true,
      src: true,
      altText: true,
      caption: true,
      sortOrder: true,
    },
  },
} satisfies Prisma.CabinSelect;

type CabinRecord = Prisma.CabinGetPayload<{
  select: typeof cabinSelect;
}>;

function toCabinCard(cabin: CabinRecord): CabinCard {
  return {
    id: cabin.id,
    slug: cabin.slug,
    name: cabin.name,
    shortDescription: cabin.shortDescription,
    description: cabin.description,
    propertyInfo: cabin.propertyInfo,
    address: cabin.address,
    latitude: cabin.latitude,
    longitude: cabin.longitude,
    yearBuilt: cabin.yearBuilt,
    sleeps: cabin.sleeps,
    areaSqm: cabin.areaSqm,
    isPublished: cabin.isPublished,
    images: cabin.images.map((image) => ({
      id: image.id,
      src: image.src,
      altText: image.altText,
      caption: image.caption,
      sortOrder: image.sortOrder,
    })),
  };
}

export async function getPublicCabins(): Promise<CabinCard[]> {
  const cabins = await prisma.cabin.findMany({
    where: {
      isPublished: true,
    },
    orderBy: {
      name: "asc",
    },
    select: cabinSelect,
  });

  return cabins.map(toCabinCard);
}

export async function getAllCabins(): Promise<CabinCard[]> {
  const cabins = await prisma.cabin.findMany({
    orderBy: {
      name: "asc",
    },
    select: cabinSelect,
  });

  return cabins.map(toCabinCard);
}

export async function getCabinBySlug(slug: string): Promise<CabinCard | null> {
  const cabin = await prisma.cabin.findUnique({
    where: {
      slug,
    },
    select: cabinSelect,
  });

  return cabin ? toCabinCard(cabin) : null;
}
