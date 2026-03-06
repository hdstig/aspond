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
import { getDictionary, type AppLanguage } from "@/lib/i18n";
import { ASPOND_CENTER } from "@/lib/site-config";

const AdminPositionPicker = dynamic(
  () => import("@/components/admin-position-picker").then((module) => module.AdminPositionPicker),
  {
    ssr: false,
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
  requiredText,
}: {
  children: React.ReactNode;
  required?: boolean;
  requiredText: string;
}) {
  return (
    <span className="field-label">
      {children}
      {required ? (
        <>
          <span aria-hidden="true" className="required-mark">
            *
          </span>
          <span className="sr-only"> {requiredText}</span>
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
  language,
  values,
  submitLabel,
  formAction,
}: {
  language: AppLanguage;
  values: CabinFormValues;
  submitLabel: string;
  formAction: AdminCabinFormAction;
}) {
  const dictionary = getDictionary(language);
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
  const [isMapReady, setIsMapReady] = useState(false);
  const searchRequestRef = useRef(0);

  useEffect(() => {
    setDraft(state.values);
    setFieldErrors(state.errors);
    setFormError(state.formError);
  }, [state]);

  useEffect(() => {
    setIsMapReady(true);
  }, []);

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
      text: dictionary.adminForm.searchLoading,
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
        throw new Error(payload.error ?? dictionary.addressApi.unavailable);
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
        text: dictionary.adminForm.searchReady(results.length),
      });
      return results;
    } catch (error) {
      if (requestId !== searchRequestRef.current) {
        return [];
      }

      setSearchResults([]);
      setSearchMessage({
        tone: "error",
        text: error instanceof Error ? error.message : dictionary.addressApi.unavailable,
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
        text: dictionary.adminForm.searchTooShort,
      });
      return;
    }

    await runAddressLookup(
      `/api/address-search?mode=search&lang=${language}&query=${encodeURIComponent(query)}`,
      dictionary.adminForm.searchEmpty,
    );
  }

  async function lookupNearestAddress(latitude: number, longitude: number) {
    const results = await runAddressLookup(
      `/api/address-search?mode=reverse&lang=${language}&lat=${latitude}&lng=${longitude}`,
      dictionary.adminForm.reverseEmpty,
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
      text: dictionary.adminForm.reversePrefilled(nearest.label),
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
      text: dictionary.adminForm.addressSelected(result.label),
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

      <p className="required-legend">{dictionary.adminForm.requiredLegend}</p>

      {hasErrors ? (
        <div aria-live="polite" className="field-error-summary" id={summaryId()} role="alert">
          <strong>{formError ?? dictionary.adminForm.defaultErrorSummary}</strong>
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
          <FieldLabel required requiredText={dictionary.common.requiredField}>
            {dictionary.adminForm.name}
          </FieldLabel>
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
          <FieldLabel required requiredText={dictionary.common.requiredField}>Slug</FieldLabel>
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
          <FieldLabel requiredText={dictionary.common.requiredField}>
            {dictionary.adminForm.address}
          </FieldLabel>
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
                {dictionary.adminForm.searchAddress}
              </button>
              <button
                className="button button-ghost"
                disabled={isSearching || !hasValidPosition}
                onClick={() => void lookupNearestAddress(pickerLatitude, pickerLongitude)}
                type="button"
              >
                {dictionary.adminForm.useSelectedPoint}
              </button>
            </div>
          </div>
          <p className="field-help" id={fieldHelpId("address")}>
            {dictionary.adminForm.addressHelp}
          </p>
          <FieldError id={fieldErrorId("address")} message={fieldErrors.address} />
          <div
            aria-live="polite"
            className={`address-search-status${searchMessage ? ` is-${searchMessage.tone}` : ""}`}
            id={searchStatusId()}
          >
            {searchMessage?.text ?? dictionary.adminForm.searchIdle}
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
              <FieldLabel required requiredText={dictionary.common.requiredField}>
                {dictionary.adminForm.latitude}
              </FieldLabel>
              <input
                aria-describedby={describedBy("latitude", [coordinateDescriptionId()])}
                aria-invalid={fieldErrors.latitude ? "true" : "false"}
                id={fieldId("latitude")}
                inputMode="decimal"
                lang={language}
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
              <FieldLabel required requiredText={dictionary.common.requiredField}>
                {dictionary.adminForm.longitude}
              </FieldLabel>
              <input
                aria-describedby={describedBy("longitude", [coordinateDescriptionId()])}
                aria-invalid={fieldErrors.longitude ? "true" : "false"}
                id={fieldId("longitude")}
                inputMode="decimal"
                lang={language}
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
              {dictionary.adminForm.coordinatesHelp}
            </p>

            <div className="admin-position-summary">
              <strong>{dictionary.adminForm.selectedPosition}</strong>
              <span>
                {formatCoordinate(pickerLatitude)}, {formatCoordinate(pickerLongitude)}
              </span>
            </div>
          </div>

          <div className="admin-map-card">
            <div className="admin-map-copy">
              <strong>{dictionary.adminForm.mapTitle}</strong>
              <p>{dictionary.adminForm.mapBody}</p>
            </div>

            {isMapReady ? (
              <AdminPositionPicker
                ariaLabel={`${dictionary.adminForm.mapTitle}. ${dictionary.adminForm.coordinatesHelp}`}
                latitude={pickerLatitude}
                longitude={pickerLongitude}
                onSelect={applyMapPosition}
              />
            ) : (
              <div className="map-loading admin-map-loading">
                <h3>{dictionary.adminForm.loadingTitle}</h3>
                <p>{dictionary.adminForm.loadingBody}</p>
              </div>
            )}
          </div>
        </div>

        <label className="field" htmlFor={fieldId("yearBuilt")}>
          <FieldLabel requiredText={dictionary.common.requiredField}>{dictionary.adminForm.yearBuilt}</FieldLabel>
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
          <FieldLabel requiredText={dictionary.common.requiredField}>{dictionary.adminForm.sleeps}</FieldLabel>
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
          <FieldLabel requiredText={dictionary.common.requiredField}>{dictionary.adminForm.areaSqm}</FieldLabel>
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
          <FieldLabel requiredText={dictionary.common.requiredField}>{dictionary.adminForm.shortDescription}</FieldLabel>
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
          <FieldLabel requiredText={dictionary.common.requiredField}>{dictionary.adminForm.description}</FieldLabel>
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
          <FieldLabel requiredText={dictionary.common.requiredField}>{dictionary.adminForm.propertyInfo}</FieldLabel>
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
          <span>{dictionary.adminForm.isPublished}</span>
        </label>
      </div>

      <div className="admin-form-actions">
        <button aria-disabled={isPending} className="button button-primary" disabled={isPending} type="submit">
          {isPending ? dictionary.adminForm.savePending : submitLabel}
        </button>
      </div>
    </form>
  );
}
