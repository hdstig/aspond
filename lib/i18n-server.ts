import { cookies } from "next/headers";

import { LANGUAGE_COOKIE_NAME, normalizeLanguage, type AppLanguage } from "@/lib/i18n";

export async function getPreferredLanguage(): Promise<AppLanguage> {
  const cookieStore = await cookies();
  return normalizeLanguage(cookieStore.get(LANGUAGE_COOKIE_NAME)?.value);
}
