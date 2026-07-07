"use server";

// Setting the cookie in a Server Action (instead of document.cookie on the
// client) guarantees the new locale is applied on the very next render:
// cookie mutations make Next re-render the route in the action response.

import { cookies } from "next/headers";
import { isLocale, LOCALE_COOKIE } from "./messages";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export async function setLocale(locale: string): Promise<void> {
  if (!isLocale(locale)) return;
  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: ONE_YEAR_SECONDS,
    sameSite: "lax",
  });
}
