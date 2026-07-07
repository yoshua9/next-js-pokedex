// Locale primitives shared by the app. UI copy itself lives in the
// next-intl catalogs at messages/es.json and messages/en.json — see
// src/i18n/request.ts for how the active locale picks a catalog. API data
// labels (types, stats, generations) come localized from the PokéAPI itself,
// see lib/pokeapi/labels.ts. Species names stay as the API's canonical slugs
// (localizing them would require one /pokemon-species request per species).

export const LOCALES = ["es", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "es";
export const LOCALE_COOKIE = "locale";

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}
