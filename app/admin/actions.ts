"use server";

import { compare } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { clearAdminSession, createAdminSession, requireAdmin } from "@/lib/auth";
import {
  cabinFormValuesFromFormData,
  createCabinFormStateFromValues,
  type CabinFieldErrors,
  type CabinFormState,
} from "@/lib/cabin-form";
import { prisma } from "@/lib/prisma";
import { removeStoredImage, saveImageFile } from "@/lib/uploads";

function requiredTextField(label: string, max: number) {
  return z
    .string()
    .trim()
    .min(1, `${label} er påkravd.`)
    .max(max, `${label} kan ikkje vere lengre enn ${max} teikn.`);
}

function optionalTextField(label: string, max: number) {
  return z.string().trim().max(max, `${label} kan ikkje vere lengre enn ${max} teikn.`);
}

function coordinateField(label: string, min: number, max: number) {
  return z
    .string()
    .trim()
    .min(1, `${label} er påkravd.`)
    .transform((value, context) => {
      const normalized = value.replace(",", ".");
      const parsed = Number.parseFloat(normalized);

      if (!Number.isFinite(parsed)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${label} må vere eit gyldig tal.`,
        });
        return z.NEVER;
      }

      return parsed;
    })
    .pipe(z.number().min(min, `${label} må vere mellom ${min} og ${max}.`).max(max, `${label} må vere mellom ${min} og ${max}.`));
}

function optionalIntegerField(label: string, min: number, max: number) {
  return z.string().trim().transform((value, context) => {
    if (!value) {
      return null;
    }

    if (!/^-?\d+$/.test(value)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${label} må vere eit heiltal.`,
      });
      return z.NEVER;
    }

    const parsed = Number.parseInt(value, 10);

    if (parsed < min || parsed > max) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${label} må vere mellom ${min} og ${max}.`,
      });
      return z.NEVER;
    }

    return parsed;
  });
}

const cabinSchema = z.object({
  id: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  slug: z
    .string()
    .trim()
    .min(1, "Slug er påkravd.")
    .max(60, "Slug kan ikkje vere lengre enn 60 teikn.")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug må bruke små bokstavar, tal og bindestrek."),
  name: requiredTextField("Hyttenamn", 120),
  shortDescription: optionalTextField("Kort skildring", 280),
  description: optionalTextField("Skildringa", 5000),
  propertyInfo: optionalTextField("Eigedomsinformasjonen", 5000),
  address: z
    .string()
    .trim()
    .max(180, "Adresse kan ikkje vere lengre enn 180 teikn.")
    .transform((value) => (value.length > 0 ? value : null)),
  latitude: coordinateField("Breiddegrad", -90, 90),
  longitude: coordinateField("Lengdegrad", -180, 180),
  yearBuilt: optionalIntegerField("Byggeår", 1800, 2100),
  sleeps: optionalIntegerField("Sengeplassar", 0, 50),
  areaSqm: optionalIntegerField("Areal", 0, 3000),
  isPublished: z.boolean(),
});

function adminUrl(kind: "error" | "message", message: string) {
  return `/admin?${new URLSearchParams({
    [kind]: message,
  }).toString()}`;
}

function adminLoginUrl(kind: "error" | "message", message: string) {
  return `/admin/login?${new URLSearchParams({
    [kind]: message,
  }).toString()}`;
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function toNullableString(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function toFieldErrors(error: z.ZodError): CabinFieldErrors {
  const fieldErrors: CabinFieldErrors = {};

  for (const issue of error.issues) {
    const field = issue.path[0];

    if (typeof field !== "string" || field in fieldErrors) {
      continue;
    }

    fieldErrors[field as keyof CabinFieldErrors] = issue.message;
  }

  return fieldErrors;
}

function parseCabinForm(formData: FormData) {
  const values = cabinFormValuesFromFormData(formData);
  const parsed = cabinSchema.safeParse(values);

  if (!parsed.success) {
    return {
      success: false as const,
      state: createCabinFormStateFromValues(values, {
        errors: toFieldErrors(parsed.error),
        formError: "Rett opp dei markerte felta og prøv igjen.",
      }),
    };
  }

  return {
    success: true as const,
    data: parsed.data,
    values,
  };
}

function revalidateCabinPaths(slug: string, previousSlug?: string) {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath(`/hytter/${slug}`);

  if (previousSlug && previousSlug !== slug) {
    revalidatePath(`/hytter/${previousSlug}`);
  }
}

export async function loginAction(formData: FormData) {
  const email = readString(formData, "email").trim().toLowerCase();
  const password = readString(formData, "password");

  if (!email || !password) {
    redirect(adminLoginUrl("error", "Skriv inn både e-post og passord."));
  }

  const admin = await prisma.adminUser.findUnique({
    where: {
      email,
    },
  });

  if (!admin || !(await compare(password, admin.passwordHash))) {
    redirect(adminLoginUrl("error", "Feil e-post eller passord."));
  }

  await createAdminSession(admin.id);
  redirect(adminUrl("message", "Innlogginga var vellukka."));
}

export async function logoutAction() {
  await clearAdminSession();
  redirect(adminLoginUrl("message", "Du er logga ut."));
}

export async function createCabinAction(
  _previousState: CabinFormState,
  formData: FormData,
): Promise<CabinFormState> {
  await requireAdmin();
  const parsed = parseCabinForm(formData);

  if (!parsed.success) {
    return parsed.state;
  }

  const { data, values } = parsed;
  const { id, ...cabinData } = data;
  void id;

  const existingSlug = await prisma.cabin.findUnique({
    where: {
      slug: data.slug,
    },
    select: {
      id: true,
    },
  });

  if (existingSlug) {
    return createCabinFormStateFromValues(values, {
      errors: {
        slug: "Slug er allereie i bruk.",
      },
      formError: "Vel ein annan slug før du lagrar.",
    });
  }

  const cabin = await prisma.cabin.create({
    data: cabinData,
    select: {
      slug: true,
    },
  });

  revalidateCabinPaths(cabin.slug);
  redirect(adminUrl("message", "Ny hytte er lagd til."));
}

export async function updateCabinAction(
  _previousState: CabinFormState,
  formData: FormData,
): Promise<CabinFormState> {
  await requireAdmin();
  const parsed = parseCabinForm(formData);

  if (!parsed.success) {
    return parsed.state;
  }

  const { data, values } = parsed;
  const { id, ...cabinData } = data;

  if (!id) {
    return createCabinFormStateFromValues(values, {
      formError: "Mangar hytte-ID for oppdatering.",
    });
  }

  const existingCabin = await prisma.cabin.findUnique({
    where: {
      id,
    },
    select: {
      slug: true,
    },
  });

  if (!existingCabin) {
    return createCabinFormStateFromValues(values, {
      formError: "Hytta finst ikkje lenger.",
    });
  }

  const conflictingSlug = await prisma.cabin.findFirst({
    where: {
      slug: data.slug,
      NOT: {
        id,
      },
    },
    select: {
      id: true,
    },
  });

  if (conflictingSlug) {
    return createCabinFormStateFromValues(values, {
      errors: {
        slug: "Slug er allereie i bruk av ei anna hytte.",
      },
      formError: "Vel ein unik slug før du lagrar.",
    });
  }

  await prisma.cabin.update({
    where: {
      id,
    },
    data: cabinData,
  });

  revalidateCabinPaths(data.slug, existingCabin.slug);
  redirect(adminUrl("message", "Hytta er oppdatert."));
}

export async function deleteCabinAction(formData: FormData) {
  await requireAdmin();
  const id = readString(formData, "id");

  if (!id) {
    redirect(adminUrl("error", "Mangar hytte-ID for sletting."));
  }

  const cabin = await prisma.cabin.findUnique({
    where: {
      id,
    },
    select: {
      slug: true,
      images: {
        select: {
          src: true,
        },
      },
    },
  });

  if (!cabin) {
    redirect(adminUrl("error", "Hytta finst ikkje lenger."));
  }

  await prisma.cabin.delete({
    where: {
      id,
    },
  });

  await Promise.all(cabin.images.map((image) => removeStoredImage(image.src)));

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath(`/hytter/${cabin.slug}`);
  redirect(adminUrl("message", "Hytta er sletta."));
}

export async function uploadCabinImageAction(formData: FormData) {
  await requireAdmin();

  const cabinId = readString(formData, "cabinId");
  const altText = readString(formData, "altText").trim();
  const caption = toNullableString(readString(formData, "caption"));
  const image = formData.get("image");

  if (!cabinId) {
    redirect(adminUrl("error", "Mangar hytte-ID for biletopplasting."));
  }

  if (!(image instanceof File) || image.size === 0) {
    redirect(adminUrl("error", "Vel ei biletfil før du lastar opp."));
  }

  if (!altText) {
    redirect(adminUrl("error", "Alt-tekst er påkravd for bilete."));
  }

  const cabin = await prisma.cabin.findUnique({
    where: {
      id: cabinId,
    },
    select: {
      slug: true,
      _count: {
        select: {
          images: true,
        },
      },
    },
  });

  if (!cabin) {
    redirect(adminUrl("error", "Hytta finst ikkje lenger."));
  }

  const src = await saveImageFile(image);

  await prisma.cabinImage.create({
    data: {
      cabinId,
      src,
      altText,
      caption,
      sortOrder: cabin._count.images,
    },
  });

  revalidateCabinPaths(cabin.slug);
  redirect(adminUrl("message", "Biletet er lasta opp."));
}

export async function deleteCabinImageAction(formData: FormData) {
  await requireAdmin();

  const imageId = readString(formData, "imageId");

  if (!imageId) {
    redirect(adminUrl("error", "Mangar bilet-ID for sletting."));
  }

  const image = await prisma.cabinImage.findUnique({
    where: {
      id: imageId,
    },
    select: {
      src: true,
      cabin: {
        select: {
          slug: true,
        },
      },
    },
  });

  if (!image) {
    redirect(adminUrl("error", "Biletet finst ikkje lenger."));
  }

  await prisma.cabinImage.delete({
    where: {
      id: imageId,
    },
  });

  await removeStoredImage(image.src);
  revalidateCabinPaths(image.cabin.slug);
  redirect(adminUrl("message", "Biletet er sletta."));
}
