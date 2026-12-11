"use server";

import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  isValidLocale,
  LOCALE_COOKIE,
  type Locale,
} from "./i18n";

const LOCALE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

export async function getServerLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const value = cookieStore.get(LOCALE_COOKIE)?.value;
  return isValidLocale(value) ? value : DEFAULT_LOCALE;
}

export async function setLocaleAction(locale: Locale): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE, locale, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: LOCALE_MAX_AGE,
  });
}
