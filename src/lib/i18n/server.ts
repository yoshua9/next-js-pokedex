// Typed wrapper around next-intl's own locale resolution (which reads the
// cookie via src/i18n/request.ts), for server code that needs our narrower
// Locale type — e.g. lib/pokeapi/labels.ts, which is not next-intl's concern.
import { getLocale as getIntlLocale } from "next-intl/server";
import { DEFAULT_LOCALE, isLocale, type Locale } from "./messages";

export async function getLocale(): Promise<Locale> {
  const locale = await getIntlLocale();
  return isLocale(locale) ? locale : DEFAULT_LOCALE;
}
