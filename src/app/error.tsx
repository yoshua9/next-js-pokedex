"use client";

import { useEffect } from "react";
import { RotateCcwIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

// Route-level error boundary: shown when data loading fails (e.g. the
// PokéAPI is unreachable). reset() re-renders the segment and retries.
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("Errors");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center">
      <p className="font-mono text-xs tracking-[0.25em] text-muted-foreground uppercase">
        {t("errorEyebrow")}
      </p>
      <h1 className="text-2xl font-bold">{t("errorTitle")}</h1>
      <p className="max-w-sm text-sm text-muted-foreground">{t("errorBody")}</p>
      <Button className="mt-2" onClick={() => reset()}>
        <RotateCcwIcon />
        {t("retry")}
      </Button>
    </main>
  );
}
