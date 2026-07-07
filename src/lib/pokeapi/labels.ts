// Localized labels for API-sourced data (types, stats, generations), taken
// from the PokéAPI's own `names` arrays instead of a hand-written dictionary.
// /type and /generation are already fetched by the index builder, so Next's
// fetch cache makes these requests essentially free; only /stat/{name} (6) is new.

import { LOCALES, type Locale } from "@/lib/i18n/messages";
import { fetchJson, mapWithConcurrency, toDisplayName } from "./client";
import {
  GENERATION_COUNT,
  STAT_NAMES,
  TYPE_NAMES,
  type ApiLabels,
  type ApiName,
  type ApiStat,
  type TypeName,
} from "./types";

const CONCURRENCY = 10;
const LABELS_TTL_MS = 24 * 60 * 60 * 1000;

type NamedResource = { name: string; names: ApiName[] };
type LabelSources = {
  types: NamedResource[];
  stats: NamedResource[];
  generations: NamedResource[];
};

/** Picks the name for a locale, falling back to English, then to the slug. */
export function localizedName(resource: NamedResource, locale: Locale): string {
  const byLanguage = (language: string) =>
    resource.names.find((n) => n.language.name === language)?.name;
  return byLanguage(locale) ?? byLanguage("en") ?? toDisplayName(resource.name);
}

/** Pure assembly of per-locale labels from the raw resources (testable). */
export function buildLabels(sources: LabelSources, locale: Locale): ApiLabels {
  const types = Object.fromEntries(
    sources.types.map((type) => [type.name, localizedName(type, locale)]),
  ) as Record<TypeName, string>;

  const stats = Object.fromEntries(
    sources.stats.map((stat) => [stat.name, localizedName(stat, locale)]),
  );

  const generations = Object.fromEntries(
    sources.generations.map((generation, index) => [index + 1, localizedName(generation, locale)]),
  );

  return { types, stats, generations };
}

/**
 * Slug-derived labels used when the API cannot be reached. Labels are
 * cosmetic: the page itself will surface the real error via its boundary.
 */
export function fallbackLabels(locale: Locale): ApiLabels {
  const generationWord = locale === "es" ? "Generación" : "Generation";
  return {
    types: Object.fromEntries(
      TYPE_NAMES.map((name) => [name, toDisplayName(name)]),
    ) as Record<TypeName, string>,
    stats: Object.fromEntries(STAT_NAMES.map((name) => [name, toDisplayName(name)])),
    generations: Object.fromEntries(
      Array.from({ length: GENERATION_COUNT }, (_, i) => [i + 1, `${generationWord} ${i + 1}`]),
    ),
  };
}

async function fetchLabelSources(): Promise<LabelSources> {
  const generationNumbers = Array.from({ length: GENERATION_COUNT }, (_, i) => i + 1);
  const [types, stats, generations] = await Promise.all([
    mapWithConcurrency([...TYPE_NAMES], CONCURRENCY, (name) =>
      fetchJson<NamedResource>(`/type/${name}`),
    ),
    mapWithConcurrency([...STAT_NAMES], CONCURRENCY, (name) =>
      fetchJson<ApiStat>(`/stat/${name}`),
    ),
    mapWithConcurrency(generationNumbers, CONCURRENCY, (n) =>
      fetchJson<NamedResource>(`/generation/${n}`),
    ),
  ]);
  return { types, stats, generations };
}

async function buildAllLabels(): Promise<Record<Locale, ApiLabels>> {
  const sources = await fetchLabelSources();
  return Object.fromEntries(
    LOCALES.map((locale) => [locale, buildLabels(sources, locale)]),
  ) as Record<Locale, ApiLabels>;
}

// Same caching strategy as the index: one build per process, reset on failure.
let labelsPromise: Promise<Record<Locale, ApiLabels>> | null = null;
let builtAt = 0;

export async function getApiLabels(locale: Locale): Promise<ApiLabels> {
  if (labelsPromise && Date.now() - builtAt > LABELS_TTL_MS) {
    labelsPromise = null;
  }
  if (!labelsPromise) {
    builtAt = Date.now();
    labelsPromise = buildAllLabels().catch((error) => {
      labelsPromise = null;
      throw error;
    });
  }
  return (await labelsPromise)[locale];
}
