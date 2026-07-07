"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { setLocale } from "@/lib/i18n/actions";
import type { Locale } from "@/lib/i18n/messages";

// The button shows the language it switches TO. The cookie is set by a
// Server Action so the router refresh that follows always sees the new
// value and re-renders the whole server tree — including next-intl's own
// message catalog — in the other language.
export function LanguageToggle() {
  const router = useRouter();
  const locale = useLocale() as Locale;
  const t = useTranslations("Toolbar");
  const [isPending, startTransition] = useTransition();
  const target: Locale = locale === "es" ? "en" : "es";

  const switchLocale = () => {
    startTransition(async () => {
      await setLocale(target);
      router.refresh();
    });
  };

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={t("switchLanguage")}
      className="bg-background/70 font-mono text-xs font-semibold backdrop-blur"
      disabled={isPending}
      onClick={switchLocale}
    >
      {target.toUpperCase()}
    </Button>
  );
}
