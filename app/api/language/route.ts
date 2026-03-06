import { NextResponse } from "next/server";

import {
  DEFAULT_LANGUAGE,
  LANGUAGE_COOKIE_NAME,
  normalizeLanguage,
} from "@/lib/i18n";

type SetLanguagePayload = {
  language?: string;
};

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as SetLanguagePayload | null;
  const language = normalizeLanguage(payload?.language) ?? DEFAULT_LANGUAGE;
  const response = NextResponse.json({ language, ok: true });

  response.cookies.set(LANGUAGE_COOKIE_NAME, language, {
    httpOnly: false,
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
  });

  return response;
}
