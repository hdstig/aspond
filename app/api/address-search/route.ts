import { NextResponse } from "next/server";

import {
  normalizeKartverketAddress,
  type KartverketAddress,
} from "@/lib/address-search";
import { getDictionary, normalizeLanguage } from "@/lib/i18n";

const KARTVERKET_BASE_URL = "https://ws.geonorge.no/adresser/v1";

type KartverketResponse = {
  adresser?: KartverketAddress[];
};

function jsonError(message: string, status: number) {
  return NextResponse.json(
    {
      error: message,
    },
    {
      status,
    },
  );
}

async function fetchKartverket(pathname: string, searchParams: URLSearchParams) {
  const url = new URL(`${KARTVERKET_BASE_URL}${pathname}`);
  url.search = searchParams.toString();

  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Kartverket svarte med ${response.status}.`);
  }

  return (await response.json()) as KartverketResponse;
}

function normalizeResponse(payload: KartverketResponse) {
  return (payload.adresser ?? [])
    .map((entry) => normalizeKartverketAddress(entry))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
    .slice(0, 6);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const language = normalizeLanguage(url.searchParams.get("lang"));
  const messages = getDictionary(language).addressApi;
  const mode = url.searchParams.get("mode") ?? "search";

  try {
    if (mode === "reverse") {
      const latitude = Number.parseFloat(url.searchParams.get("lat") ?? "");
      const longitude = Number.parseFloat(url.searchParams.get("lng") ?? "");

      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        return jsonError(messages.invalidCoordinates, 400);
      }

      const payload = await fetchKartverket(
        "/punktsok",
        new URLSearchParams({
          lat: latitude.toString(),
          lon: longitude.toString(),
          radius: "120",
        }),
      );

      return NextResponse.json({
        results: normalizeResponse(payload),
      });
    }

    const query = url.searchParams.get("query")?.trim() ?? "";

    if (query.length < 2) {
      return jsonError(messages.searchTooShort, 400);
    }

    const payload = await fetchKartverket(
      "/sok",
      new URLSearchParams({
        sok: query,
      }),
    );

    return NextResponse.json({
      results: normalizeResponse(payload),
    });
  } catch {
    return jsonError(messages.unavailable, 502);
  }
}
