"use client";

import dynamic from "next/dynamic";
import { useActionState, useEffect, useId, useRef, useState } from "react";

import type { AddressSearchResult } from "@/lib/address-search";
import {
  createCabinFormStateFromValues,
  type CabinFieldErrors,
  type CabinFormField,
  type CabinFormState,
  type CabinFormValues,
} from "@/lib/cabin-form";
import { ASPOND_CENTER } from "@/lib/site-config";

const AdminPositionPicker = dynamic(
  () => import("@/components/admin-position-picker").then((module) => module.AdminPositionPicker),
  {
    ssr: false,
    loading: () => (
      <div className="map-loading admin-map-loading">
        <h3>Kartveljaren lastar</h3>
        <p>Du kan snart klikke i kartet eller dra markøren for å setje posisjonen.</p>
      </div>
    ),
  },
);

type AdminCabinFormAction = (
  previousState: CabinFormState,
  formData: FormData,
) => Promise<CabinFormState>;

type AddressSearchResponse = {
  error?: string;
  results?: AddressSearchResult[];
};

type SearchMessage = {
  tone: "error" | "info" | "success";
  text: string;
};

function isValidLatitude(value: number) {
  return Number.isFinite(value) && value >= -90 && value <= 90;
}

function isValidLongitude(value: number) {
  return Number.isFinite(value) && value >= -180 && value <= 180;
}

function formatCoordinate(value: number) {
  return value.toFixed(5);
}

function truncateText(value: string, maxLength: number) {
  return value.length > maxLength ? value.slice(0, maxLength) : value;
}

function FieldLabel({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <span className="field-label">
      {children}
      {required ? (
        <>
          <span aria-hidden="true" className="required-mark">
            *
          </span>
          <span className="sr-only"> påkravd</span>
        </>
      ) : null}
    </span>
  );
}

function FieldError({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  if (!message) {
    return null;
  }

  return (
    <span className="field-error" id={id} role="alert">
      {message}
    </span>
  );
}

export function AdminCabinForm({
  values,
  submitLabel,
  formAction,
}: {
  values: CabinFormValues;
  submitLabel: string;
  formAction: AdminCabinFormAction;
}) {
  const formKeyPrefix = useId().replace(/:/g, "");
  const [state, submitAction, isPending] = useActionState(
    formAction,
    createCabinFormStateFromValues(values),
  );
  const [draft, setDraft] = useState(state.values);
  const [fieldErrors, setFieldErrors] = useState<CabinFieldErrors>(state.errors);
  const [formError, setFormError] = useState(state.formError);
  const [searchResults, setSearchResults] = useState<AddressSearchResult[]>([]);
  const [searchMessage, setSearchMessage] = useState<SearchMessage | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const searchRequestRef = useRef(0);

  useEffect(() => {
    setDraft(state.values);
    setFieldErrors(state.errors);
    setFormError(state.formError);
  }, [state]);

  function fieldId(field: CabinFormField) {
    return `${formKeyPrefix}-${field}`;
  }

  function fieldErrorId(field: CabinFormField) {
    return `${fieldId(field)}-error`;
  }

  function fieldHelpId(field: CabinFormField) {
    return `${fieldId(field)}-help`;
  }

  function clearFieldError(field: CabinFormField) {
    setFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
    setFormError(null);
  }

  function updateField<Field extends CabinFormField>(field: Field, value: CabinFormValues[Field]) {
    setDraft((current) => ({
      ...current,
      [field]: value,
    }));

    if (field === "address") {
      setSearchResults([]);
      setSearchMessage(null);
    }

    clearFieldError(field);
  }

  function coordinateDescriptionId() {
    return `${formKeyPrefix}-coordinates-description`;
  }

  function searchStatusId() {
    return `${formKeyPrefix}-search-status`;
  }

  function summaryId() {
    return `${formKeyPrefix}-summary`;
  }

  function describedBy(field: CabinFormField, extras: string[] = []) {
    const ids = [...extras];

    if (fieldErrors[field]) {
      ids.push(fieldErrorId(field));
    }

    return ids.length > 0 ? ids.join(" ") : undefined;
  }

  async function runAddressLookup(url: string, emptyMessage: string) {
    const requestId = searchRequestRef.current + 1;
    searchRequestRef.current = requestId;
    setIsSearching(true);
    setSearchMessage({
      tone: "info",
      text: "Hentar adresseforslag frå Kartverket...",
    });

    try {
      const response = await fetch(url, {
        cache: "no-store",
        method: "GET",
      });
      const payload = (await response.json()) as AddressSearchResponse;

      if (requestId !== searchRequestRef.current) {
        return [];
      }

      if (!response.ok) {
        throw new Error(payload.error ?? "Klarte ikkje å hente adresser.");
      }

      const results = payload.results ?? [];
      setSearchResults(results);

      if (results.length === 0) {
        setSearchMessage({
          tone: "info",
          text: emptyMessage,
        });
        return [];
      }

      setSearchMessage({
        tone: "success",
        text: `${results.length} adresseforslag klare.`,
      });
      return results;
    } catch (error) {
      if (requestId !== searchRequestRef.current) {
        return [];
      }

      setSearchResults([]);
      setSearchMessage({
        tone: "error",
        text: error instanceof Error ? error.message : "Klarte ikkje å hente adresser.",
      });
      return [];
    } finally {
      if (requestId === searchRequestRef.current) {
        setIsSearching(false);
      }
    }
  }

  async function handleAddressSearch() {
    const query = draft.address.trim();

    if (query.length < 2) {
      setSearchResults([]);
      setSearchMessage({
        tone: "error",
        text: "Skriv minst to teikn før du søkjer etter adresse.",
      });
      return;
    }

    await runAddressLookup(
      `/api/address-search?mode=search&query=${encodeURIComponent(query)}`,
      "Ingen adresser matcha søket ditt.",
    );
  }

  async function lookupNearestAddress(latitude: number, longitude: number) {
    const results = await runAddressLookup(
      `/api/address-search?mode=reverse&lat=${latitude}&lng=${longitude}`,
      "Fann ingen nærliggjande adresse for dette punktet.",
    );
    const nearest = results[0];

    if (!nearest) {
      return;
    }

    setDraft((current) => ({
      ...current,
      address: truncateText(nearest.label, 180),
    }));
    clearFieldError("address");
    setSearchMessage({
      tone: "success",
      text: `Næraste adresse er førehandsfylt: ${nearest.label}.`,
    });
  }

  function applySearchResult(result: AddressSearchResult) {
    setDraft((current) => ({
      ...current,
      address: truncateText(result.label, 180),
      latitude: formatCoordinate(result.latitude),
      longitude: formatCoordinate(result.longitude),
    }));
    setSearchResults([]);
    clearFieldError("address");
    clearFieldError("latitude");
    clearFieldError("longitude");
    setSearchMessage({
      tone: "success",
      text: `Adresse vald: ${result.label}.`,
    });
  }

  function applyMapPosition(nextLatitude: number, nextLongitude: number) {
    setDraft((current) => ({
      ...current,
      latitude: formatCoordinate(nextLatitude),
      longitude: formatCoordinate(nextLongitude),
    }));
    clearFieldError("latitude");
    clearFieldError("longitude");
    void lookupNearestAddress(nextLatitude, nextLongitude);
  }

  const latitude = Number.parseFloat(draft.latitude.replace(",", "."));
  const longitude = Number.parseFloat(draft.longitude.replace(",", "."));
  const hasValidPosition = isValidLatitude(latitude) && isValidLongitude(longitude);
  const pickerLatitude = hasValidPosition ? latitude : ASPOND_CENTER.lat;
  const pickerLongitude = hasValidPosition ? longitude : ASPOND_CENTER.lng;
  const hasErrors = Boolean(formError) || Object.keys(fieldErrors).length > 0;

  return (
    <form action={submitAction} className="admin-form" noValidate>
      {draft.id ? <input name="id" type="hidden" value={draft.id} /> : null}

      <p className="required-legend">Felt merkte med * er påkravde. Koordinatar kan skrivast manuelt.</p>

      {hasErrors ? (
        <div aria-live="polite" className="field-error-summary" id={summaryId()} role="alert">
          <strong>{formError ?? "Skjemaet har feil som må rettast."}</strong>
          <ul>
            {Object.entries(fieldErrors).map(([field, message]) => (
              <li key={field}>
                <a href={`#${fieldId(field as CabinFormField)}`}>{message}</a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="admin-form-grid">
        <label className="field" htmlFor={fieldId("name")}>
          <FieldLabel required>Hyttenamn</FieldLabel>
          <input
            aria-describedby={describedBy("name")}
            aria-invalid={fieldErrors.name ? "true" : "false"}
            id={fieldId("name")}
            name="name"
            onChange={(event) => updateField("name", event.target.value)}
            required
            type="text"
            value={draft.name}
          />
          <FieldError id={fieldErrorId("name")} message={fieldErrors.name} />
        </label>

        <label className="field" htmlFor={fieldId("slug")}>
          <FieldLabel required>Slug</FieldLabel>
          <input
            aria-describedby={describedBy("slug")}
            aria-invalid={fieldErrors.slug ? "true" : "false"}
            autoCapitalize="off"
            autoCorrect="off"
            id={fieldId("slug")}
            name="slug"
            onChange={(event) => updateField("slug", event.target.value)}
            required
            type="text"
            value={draft.slug}
          />
          <FieldError id={fieldErrorId("slug")} message={fieldErrors.slug} />
        </label>

        <div className="field field-full">
          <FieldLabel>Adresse eller område</FieldLabel>
          <div className="address-search-row">
            <input
              aria-describedby={describedBy("address", [fieldHelpId("address"), searchStatusId()])}
              aria-invalid={fieldErrors.address ? "true" : "false"}
              autoComplete="street-address"
              id={fieldId("address")}
              name="address"
              onChange={(event) => updateField("address", event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void handleAddressSearch();
                }
              }}
              type="text"
              value={draft.address}
            />
            <div className="address-search-actions">
              <button
                className="button button-secondary"
                disabled={isSearching}
                onClick={() => void handleAddressSearch()}
                type="button"
              >
                Søk adresse
              </button>
              <button
                className="button button-ghost"
                disabled={isSearching || !hasValidPosition}
                onClick={() => void lookupNearestAddress(pickerLatitude, pickerLongitude)}
                type="button"
              >
                Bruk valt kartpunkt
              </button>
            </div>
          </div>
          <p className="field-help" id={fieldHelpId("address")}>
            Søk i Kartverket eller klikk i kartet for å førehandsfylle næraste adresse.
          </p>
          <FieldError id={fieldErrorId("address")} message={fieldErrors.address} />
          <div
            aria-live="polite"
            className={`address-search-status${searchMessage ? ` is-${searchMessage.tone}` : ""}`}
            id={searchStatusId()}
          >
            {searchMessage?.text ?? "Ingen aktive adresseoppslag."}
          </div>

          {searchResults.length > 0 ? (
            <ul className="address-search-results">
              {searchResults.map((result) => (
                <li key={`${result.label}-${result.latitude}-${result.longitude}`}>
                  <button
                    className="address-search-result"
                    onClick={() => applySearchResult(result)}
                    type="button"
                  >
                    <span className="address-search-result-copy">
                      <strong>{result.address}</strong>
                      <span>{result.label}</span>
                    </span>
                    <span className="search-meta">
                      {formatCoordinate(result.latitude)}, {formatCoordinate(result.longitude)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="field field-full admin-location-grid">
          <div className="admin-coordinate-grid">
            <label className="field" htmlFor={fieldId("latitude")}>
              <FieldLabel required>Breiddegrad</FieldLabel>
              <input
                aria-describedby={describedBy("latitude", [coordinateDescriptionId()])}
                aria-invalid={fieldErrors.latitude ? "true" : "false"}
                id={fieldId("latitude")}
                inputMode="decimal"
                lang="nb"
                name="latitude"
                onChange={(event) => updateField("latitude", event.target.value)}
                pattern="^-?[0-9]+([.,][0-9]+)?$"
                required
                type="text"
                value={draft.latitude}
              />
              <FieldError id={fieldErrorId("latitude")} message={fieldErrors.latitude} />
            </label>

            <label className="field" htmlFor={fieldId("longitude")}>
              <FieldLabel required>Lengdegrad</FieldLabel>
              <input
                aria-describedby={describedBy("longitude", [coordinateDescriptionId()])}
                aria-invalid={fieldErrors.longitude ? "true" : "false"}
                id={fieldId("longitude")}
                inputMode="decimal"
                lang="nb"
                name="longitude"
                onChange={(event) => updateField("longitude", event.target.value)}
                pattern="^-?[0-9]+([.,][0-9]+)?$"
                required
                type="text"
                value={draft.longitude}
              />
              <FieldError id={fieldErrorId("longitude")} message={fieldErrors.longitude} />
            </label>

            <p className="field-help" id={coordinateDescriptionId()}>
              Klikk i kartet, dra markøren eller skriv koordinatar manuelt.
            </p>

            <div className="admin-position-summary">
              <strong>Vald posisjon</strong>
              <span>
                {formatCoordinate(pickerLatitude)}, {formatCoordinate(pickerLongitude)}
              </span>
            </div>
          </div>

          <div className="admin-map-card">
            <div className="admin-map-copy">
              <strong>Vel posisjon i kartet</strong>
              <p>Kartklikk oppdaterer koordinatane og prøver å finne næraste adresse automatisk.</p>
            </div>

            <AdminPositionPicker
              latitude={pickerLatitude}
              longitude={pickerLongitude}
              onSelect={applyMapPosition}
            />
          </div>
        </div>

        <label className="field" htmlFor={fieldId("yearBuilt")}>
          <FieldLabel>Byggeår</FieldLabel>
          <input
            aria-describedby={describedBy("yearBuilt")}
            aria-invalid={fieldErrors.yearBuilt ? "true" : "false"}
            id={fieldId("yearBuilt")}
            inputMode="numeric"
            name="yearBuilt"
            onChange={(event) => updateField("yearBuilt", event.target.value)}
            type="number"
            value={draft.yearBuilt}
          />
          <FieldError id={fieldErrorId("yearBuilt")} message={fieldErrors.yearBuilt} />
        </label>

        <label className="field" htmlFor={fieldId("sleeps")}>
          <FieldLabel>Sengeplassar</FieldLabel>
          <input
            aria-describedby={describedBy("sleeps")}
            aria-invalid={fieldErrors.sleeps ? "true" : "false"}
            id={fieldId("sleeps")}
            inputMode="numeric"
            name="sleeps"
            onChange={(event) => updateField("sleeps", event.target.value)}
            type="number"
            value={draft.sleeps}
          />
          <FieldError id={fieldErrorId("sleeps")} message={fieldErrors.sleeps} />
        </label>

        <label className="field" htmlFor={fieldId("areaSqm")}>
          <FieldLabel>Areal i m2</FieldLabel>
          <input
            aria-describedby={describedBy("areaSqm")}
            aria-invalid={fieldErrors.areaSqm ? "true" : "false"}
            id={fieldId("areaSqm")}
            inputMode="numeric"
            name="areaSqm"
            onChange={(event) => updateField("areaSqm", event.target.value)}
            type="number"
            value={draft.areaSqm}
          />
          <FieldError id={fieldErrorId("areaSqm")} message={fieldErrors.areaSqm} />
        </label>

        <label className="field field-full" htmlFor={fieldId("shortDescription")}>
          <FieldLabel>Kort skildring</FieldLabel>
          <textarea
            aria-describedby={describedBy("shortDescription")}
            aria-invalid={fieldErrors.shortDescription ? "true" : "false"}
            id={fieldId("shortDescription")}
            name="shortDescription"
            onChange={(event) => updateField("shortDescription", event.target.value)}
            rows={4}
            value={draft.shortDescription}
          />
          <FieldError id={fieldErrorId("shortDescription")} message={fieldErrors.shortDescription} />
        </label>

        <label className="field field-full" htmlFor={fieldId("description")}>
          <FieldLabel>Om hytta</FieldLabel>
          <textarea
            aria-describedby={describedBy("description")}
            aria-invalid={fieldErrors.description ? "true" : "false"}
            id={fieldId("description")}
            name="description"
            onChange={(event) => updateField("description", event.target.value)}
            rows={5}
            value={draft.description}
          />
          <FieldError id={fieldErrorId("description")} message={fieldErrors.description} />
        </label>

        <label className="field field-full" htmlFor={fieldId("propertyInfo")}>
          <FieldLabel>Om eigedomen</FieldLabel>
          <textarea
            aria-describedby={describedBy("propertyInfo")}
            aria-invalid={fieldErrors.propertyInfo ? "true" : "false"}
            id={fieldId("propertyInfo")}
            name="propertyInfo"
            onChange={(event) => updateField("propertyInfo", event.target.value)}
            rows={5}
            value={draft.propertyInfo}
          />
          <FieldError id={fieldErrorId("propertyInfo")} message={fieldErrors.propertyInfo} />
        </label>

        <label className="checkbox-field field-full" htmlFor={fieldId("isPublished")}>
          <input
            checked={draft.isPublished}
            id={fieldId("isPublished")}
            name="isPublished"
            onChange={(event) => updateField("isPublished", event.target.checked)}
            type="checkbox"
          />
          <span>Publiser hytta offentleg</span>
        </label>
      </div>

      <div className="admin-form-actions">
        <button aria-disabled={isPending} className="button button-primary" disabled={isPending} type="submit">
          {isPending ? "Lagrar..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
