export type KartverketAddress = {
  adressetekst?: string | null;
  adressetilleggsnavn?: string | null;
  kommunenavn?: string | null;
  postnummer?: string | null;
  poststed?: string | null;
  representasjonspunkt?: {
    lat?: number | null;
    lon?: number | null;
  } | null;
};

export type AddressSearchResult = {
  address: string;
  label: string;
  municipality: string | null;
  postalCode: string | null;
  postalPlace: string | null;
  latitude: number;
  longitude: number;
};

function cleanPart(value?: string | null) {
  return value?.trim() || null;
}

function joinParts(parts: Array<string | null>) {
  return parts.filter((part): part is string => Boolean(part)).join(", ");
}

export function normalizeKartverketAddress(entry: KartverketAddress): AddressSearchResult | null {
  const latitude = entry.representasjonspunkt?.lat;
  const longitude = entry.representasjonspunkt?.lon;
  const address = cleanPart(entry.adressetekst);

  if (!address || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }

  const extraName = cleanPart(entry.adressetilleggsnavn);
  const municipality = cleanPart(entry.kommunenavn);
  const postalCode = cleanPart(entry.postnummer);
  const postalPlace = cleanPart(entry.poststed);
  const postalLine = [postalCode, postalPlace].filter(Boolean).join(" ").trim() || null;
  const normalizedLatitude = Number(latitude);
  const normalizedLongitude = Number(longitude);

  return {
    address,
    label: joinParts([address, extraName, postalLine, municipality]),
    municipality,
    postalCode,
    postalPlace,
    latitude: normalizedLatitude,
    longitude: normalizedLongitude,
  };
}
