import type { CabinCard } from "@/lib/types";
import { ASPOND_CENTER } from "@/lib/site-config";

export type CabinFormValues = {
  id?: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  propertyInfo: string;
  address: string;
  latitude: string;
  longitude: string;
  yearBuilt: string;
  sleeps: string;
  areaSqm: string;
  isPublished: boolean;
};

export type CabinFormField = keyof CabinFormValues;

export type CabinFieldErrors = Partial<Record<CabinFormField, string>>;

export type CabinFormState = {
  values: CabinFormValues;
  errors: CabinFieldErrors;
  formError: string | null;
};

export function toCabinFormValues(cabin?: CabinCard): CabinFormValues {
  if (!cabin) {
    return {
      slug: "",
      name: "",
      shortDescription: "",
      description: "",
      propertyInfo: "",
      address: "",
      latitude: ASPOND_CENTER.lat.toFixed(5),
      longitude: ASPOND_CENTER.lng.toFixed(5),
      yearBuilt: "",
      sleeps: "",
      areaSqm: "",
      isPublished: true,
    };
  }

  return {
    id: cabin.id,
    slug: cabin.slug,
    name: cabin.name,
    shortDescription: cabin.shortDescription,
    description: cabin.description,
    propertyInfo: cabin.propertyInfo,
    address: cabin.address ?? "",
    latitude: cabin.latitude.toFixed(5),
    longitude: cabin.longitude.toFixed(5),
    yearBuilt: cabin.yearBuilt?.toString() ?? "",
    sleeps: cabin.sleeps?.toString() ?? "",
    areaSqm: cabin.areaSqm?.toString() ?? "",
    isPublished: cabin.isPublished,
  };
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function cabinFormValuesFromFormData(formData: FormData): CabinFormValues {
  const id = readString(formData, "id").trim();

  return {
    id: id || undefined,
    slug: readString(formData, "slug"),
    name: readString(formData, "name"),
    shortDescription: readString(formData, "shortDescription"),
    description: readString(formData, "description"),
    propertyInfo: readString(formData, "propertyInfo"),
    address: readString(formData, "address"),
    latitude: readString(formData, "latitude"),
    longitude: readString(formData, "longitude"),
    yearBuilt: readString(formData, "yearBuilt"),
    sleeps: readString(formData, "sleeps"),
    areaSqm: readString(formData, "areaSqm"),
    isPublished: formData.get("isPublished") === "on",
  };
}

export function createCabinFormState(cabin?: CabinCard): CabinFormState {
  return {
    values: toCabinFormValues(cabin),
    errors: {},
    formError: null,
  };
}

export function createCabinFormStateFromValues(
  values: CabinFormValues,
  options?: {
    errors?: CabinFieldErrors;
    formError?: string | null;
  },
): CabinFormState {
  return {
    values,
    errors: options?.errors ?? {},
    formError: options?.formError ?? null,
  };
}
