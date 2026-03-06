export type CabinImageCard = {
  id: string;
  src: string;
  altText: string;
  caption: string | null;
  sortOrder: number;
};

export type CabinCard = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  propertyInfo: string;
  address: string | null;
  latitude: number;
  longitude: number;
  yearBuilt: number | null;
  sleeps: number | null;
  areaSqm: number | null;
  isPublished: boolean;
  images: CabinImageCard[];
};
