import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import { LocaleProvider } from "@/components/locale-provider";
import { getLocale } from "@/lib/i18n/server";
import { fallbackLabels, getApiLabels } from "@/lib/pokeapi/labels";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Pokédex",
    template: "%s · Pokédex",
  },
  description:
    "Pokédex con filtros por tipo y generación, búsqueda por nombre con evoluciones y ficha de detalle. Datos en tiempo real de la PokéAPI.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  // If the API is unreachable the pages will already show their error
  // boundary; slug-derived labels keep the layout itself from crashing.
  const labels = await getApiLabels(locale).catch(() => fallbackLabels(locale));

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <NextIntlClientProvider>
          <ThemeProvider>
            <LocaleProvider labels={labels}>
              <div className="fixed top-4 right-4 z-50 flex gap-2">
                <LanguageToggle />
                <ThemeToggle />
              </div>
              {children}
            </LocaleProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
