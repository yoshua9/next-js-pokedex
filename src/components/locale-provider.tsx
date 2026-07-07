"use client";

// Carries ApiLabels (types/stats/generations localized from the PokéAPI's
// own `names` arrays) down to client components. UI copy and the active
// locale itself are next-intl's concern (useTranslations/useLocale from
// "next-intl") — this context only covers API-sourced data.
import { createContext, useContext } from "react";
import type { ApiLabels } from "@/lib/pokeapi/types";

const EMPTY_LABELS: ApiLabels = {
  types: {} as ApiLabels["types"],
  stats: {},
  generations: {},
};

const ApiLabelsContext = createContext<ApiLabels>(EMPTY_LABELS);

export function LocaleProvider({
  labels,
  children,
}: {
  labels: ApiLabels;
  children: React.ReactNode;
}) {
  return <ApiLabelsContext.Provider value={labels}>{children}</ApiLabelsContext.Provider>;
}

export function useApiLabels(): ApiLabels {
  return useContext(ApiLabelsContext);
}
