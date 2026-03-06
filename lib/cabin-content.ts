import { DEFAULT_LANGUAGE, getDictionary, type AppLanguage } from "@/lib/i18n";

export function getCabinShortDescription(
  value: string,
  language: AppLanguage = DEFAULT_LANGUAGE,
) {
  return value.trim() || getDictionary(language).contentFallback.shortDescription;
}

export function getCabinDescription(
  value: string,
  language: AppLanguage = DEFAULT_LANGUAGE,
) {
  return value.trim() || getDictionary(language).contentFallback.description;
}

export function getCabinPropertyInfo(
  value: string,
  language: AppLanguage = DEFAULT_LANGUAGE,
) {
  return value.trim() || getDictionary(language).contentFallback.propertyInfo;
}
