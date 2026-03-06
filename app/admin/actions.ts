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
import {
  getDictionary,
  type AppDictionary,
} from "@/lib/i18n";
import { getPreferredLanguage } from "@/lib/i18n-server";
import { prisma } from "@/lib/prisma";
import { removeStoredImage, saveImageFile } from "@/lib/uploads";

type ActionMessages = AppDictionary["actions"];

function requiredTextField(requiredMessage: string, tooLongMessage: string, max: number) {
  return z
    .string()
    .trim()
    .min(1, requiredMessage)
    .max(max, tooLongMessage);
}

function optionalTextField(tooLongMessage: string, max: number) {
  return z.string().trim().max(max, tooLongMessage);
}

function coordinateField(
  requiredMessage: string,
  invalidMessage: string,
  rangeMessage: string,
  min: number,
  max: number,
) {
  return z
    .string()
    .trim()
    .min(1, requiredMessage)
    .transform((value, context) => {
      const normalized = value.replace(",", ".");
      const parsed = Number.parseFloat(normalized);

      if (!Number.isFinite(parsed)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: invalidMessage,
        });
        return z.NEVER;
      }

      return parsed;
    })
    .pipe(z.number().min(min, rangeMessage).max(max, rangeMessage));
}

function optionalIntegerField(integerMessage: string, rangeMessage: string, min: number, max: number) {
  return z.string().trim().transform((value, context) => {
    if (!value) {
      return null;
    }

    if (!/^-?\d+$/.test(value)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: integerMessage,
      });
      return z.NEVER;
    }

    const parsed = Number.parseInt(value, 10);

    if (parsed < min || parsed > max) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: rangeMessage,
      });
      return z.NEVER;
    }

    return parsed;
  });
}

function createCabinSchema(messages: ActionMessages) {
  return z.object({
    id: z
      .string()
      .trim()
      .optional()
      .transform((value) => (value && value.length > 0 ? value : undefined)),
    slug: z
      .string()
      .trim()
      .min(1, messages.slugRequired)
      .max(60, messages.slugTooLong)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, messages.slugInvalid),
    name: requiredTextField(messages.nameRequired, messages.nameTooLong, 120),
    shortDescription: optionalTextField(messages.shortDescriptionTooLong, 280),
    description: optionalTextField(messages.descriptionTooLong, 5000),
    propertyInfo: optionalTextField(messages.propertyInfoTooLong, 5000),
    address: z
      .string()
      .trim()
      .max(180, messages.addressTooLong)
      .transform((value) => (value.length > 0 ? value : null)),
    latitude: coordinateField(
      messages.latitudeRequired,
      messages.latitudeInvalid,
      messages.latitudeRange,
      -90,
      90,
    ),
    longitude: coordinateField(
      messages.longitudeRequired,
      messages.longitudeInvalid,
      messages.longitudeRange,
      -180,
      180,
    ),
    yearBuilt: optionalIntegerField(messages.yearBuiltInteger, messages.yearBuiltRange, 1800, 2100),
    sleeps: optionalIntegerField(messages.sleepsInteger, messages.sleepsRange, 0, 50),
    areaSqm: optionalIntegerField(messages.areaInteger, messages.areaRange, 0, 3000),
    isPublished: z.boolean(),
  });
}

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

function parseCabinForm(formData: FormData, messages: ActionMessages) {
  const values = cabinFormValuesFromFormData(formData);
  const parsed = createCabinSchema(messages).safeParse(values);

  if (!parsed.success) {
    return {
      success: false as const,
      state: createCabinFormStateFromValues(values, {
        errors: toFieldErrors(parsed.error),
        formError: messages.fixMarkedFields,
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
  const messages = getDictionary(await getPreferredLanguage()).actions;
  const email = readString(formData, "email").trim().toLowerCase();
  const password = readString(formData, "password");

  if (!email || !password) {
    redirect(adminLoginUrl("error", messages.loginMissingCredentials));
  }

  const admin = await prisma.adminUser.findUnique({
    where: {
      email,
    },
  });

  if (!admin || !(await compare(password, admin.passwordHash))) {
    redirect(adminLoginUrl("error", messages.loginInvalidCredentials));
  }

  await createAdminSession(admin.id);
  redirect(adminUrl("message", messages.loginSuccess));
}

export async function logoutAction() {
  const messages = getDictionary(await getPreferredLanguage()).actions;
  await clearAdminSession();
  redirect(adminLoginUrl("message", messages.logoutSuccess));
}

export async function createCabinAction(
  _previousState: CabinFormState,
  formData: FormData,
): Promise<CabinFormState> {
  await requireAdmin();
  const messages = getDictionary(await getPreferredLanguage()).actions;
  const parsed = parseCabinForm(formData, messages);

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
        slug: messages.slugInUse,
      },
      formError: messages.chooseDifferentSlug,
    });
  }

  const cabin = await prisma.cabin.create({
    data: cabinData,
    select: {
      slug: true,
    },
  });

  revalidateCabinPaths(cabin.slug);
  redirect(adminUrl("message", messages.cabinCreated));
}

export async function updateCabinAction(
  _previousState: CabinFormState,
  formData: FormData,
): Promise<CabinFormState> {
  await requireAdmin();
  const messages = getDictionary(await getPreferredLanguage()).actions;
  const parsed = parseCabinForm(formData, messages);

  if (!parsed.success) {
    return parsed.state;
  }

  const { data, values } = parsed;
  const { id, ...cabinData } = data;

  if (!id) {
    return createCabinFormStateFromValues(values, {
      formError: messages.missingCabinIdUpdate,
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
      formError: messages.cabinMissing,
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
        slug: messages.slugInUseOther,
      },
      formError: messages.chooseUniqueSlug,
    });
  }

  await prisma.cabin.update({
    where: {
      id,
    },
    data: cabinData,
  });

  revalidateCabinPaths(data.slug, existingCabin.slug);
  redirect(adminUrl("message", messages.cabinUpdated));
}

export async function deleteCabinAction(formData: FormData) {
  await requireAdmin();
  const messages = getDictionary(await getPreferredLanguage()).actions;
  const id = readString(formData, "id");

  if (!id) {
    redirect(adminUrl("error", messages.missingCabinIdDelete));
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
    redirect(adminUrl("error", messages.cabinMissing));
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
  redirect(adminUrl("message", messages.cabinDeleted));
}

export async function uploadCabinImageAction(formData: FormData) {
  await requireAdmin();
  const messages = getDictionary(await getPreferredLanguage()).actions;

  const cabinId = readString(formData, "cabinId");
  const altText = readString(formData, "altText").trim();
  const caption = toNullableString(readString(formData, "caption"));
  const image = formData.get("image");

  if (!cabinId) {
    redirect(adminUrl("error", messages.missingCabinIdUpload));
  }

  if (!(image instanceof File) || image.size === 0) {
    redirect(adminUrl("error", messages.selectImageFirst));
  }

  if (!altText) {
    redirect(adminUrl("error", messages.altTextRequired));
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
    redirect(adminUrl("error", messages.cabinMissing));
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
  redirect(adminUrl("message", messages.imageUploaded));
}

export async function deleteCabinImageAction(formData: FormData) {
  await requireAdmin();
  const messages = getDictionary(await getPreferredLanguage()).actions;

  const imageId = readString(formData, "imageId");

  if (!imageId) {
    redirect(adminUrl("error", messages.missingImageIdDelete));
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
    redirect(adminUrl("error", messages.imageMissing));
  }

  await prisma.cabinImage.delete({
    where: {
      id: imageId,
    },
  });

  await removeStoredImage(image.src);
  revalidateCabinPaths(image.cabin.slug);
  redirect(adminUrl("message", messages.imageDeleted));
}
