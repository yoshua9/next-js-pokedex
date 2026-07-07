"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

// Icon visibility is CSS-driven (dark: variants), so no mounted-state dance
// is needed to avoid hydration mismatches.
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("Toolbar");

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={t("toggleTheme")}
      className="bg-background/70 backdrop-blur"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <SunIcon className="hidden dark:block" />
      <MoonIcon className="dark:hidden" />
    </Button>
  );
}
