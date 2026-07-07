"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ListFilters } from "@/components/list-filters";
import { PokemonCard } from "@/components/pokemon-card";
import { useApiLabels } from "@/components/locale-provider";
import { filterPokemon } from "@/lib/search";
import { TYPE_NAMES, type PokemonIndexEntry, type TypeName } from "@/lib/pokeapi/types";

const PAGE_SIZE = 24;
const QUERY_DEBOUNCE_MS = 250;

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  const t = useTranslations("Filters");
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex cursor-pointer items-center gap-1 rounded-full border bg-secondary px-2.5 py-0.5 text-xs text-secondary-foreground transition-colors hover:border-brand/50 hover:text-foreground"
    >
      {label}
      <XIcon aria-hidden className="size-3" />
      <span className="sr-only">{t("removeFilter")}</span>
    </button>
  );
}

// List state (filters, search text, page) lives in the URL so that coming
// back from the detail page restores it exactly; the text input keeps a local
// mirror so typing filters instantly while the URL syncs behind a debounce.
export function PokemonList({ index }: { index: PokemonIndexEntry[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const labels = useApiLabels();
  const tFilters = useTranslations("Filters");
  const t = useTranslations("List");

  const urlQuery = searchParams.get("q") ?? "";
  const rawType = searchParams.get("type");
  const type = TYPE_NAMES.includes(rawType as TypeName) ? (rawType as TypeName) : null;
  const rawGen = Number(searchParams.get("gen"));
  const generation = rawGen >= 1 && rawGen <= 9 ? rawGen : null;
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [query, setQuery] = useState(urlQuery);

  const updateParams = useCallback(
    (mutate: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams);
      mutate(params);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [searchParams, router, pathname],
  );

  // Debounced URL sync for the search text (filtering itself is instant).
  useEffect(() => {
    if (query === urlQuery) return;
    const timeout = setTimeout(() => {
      updateParams((params) => {
        if (query) params.set("q", query);
        else params.delete("q");
        params.delete("page");
      });
    }, QUERY_DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [query, urlQuery, updateParams]);

  const filtered = useMemo(
    () => filterPokemon(index, { query, type: type ?? undefined, generation: generation ?? undefined }),
    [index, query, type, generation],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const hasActiveFilters = Boolean(query || type || generation);
  const queryString = searchParams.toString();

  const setPage = (nextPage: number) =>
    updateParams((params) => {
      if (nextPage > 1) params.set("page", String(nextPage));
      else params.delete("page");
    });

  const clearFilters = () => {
    setQuery("");
    router.replace(pathname, { scroll: false });
  };

  const setType = (next: TypeName | null) =>
    updateParams((params) => {
      if (next) params.set("type", next);
      else params.delete("type");
      params.delete("page");
    });

  const setGeneration = (next: number | null) =>
    updateParams((params) => {
      if (next) params.set("gen", String(next));
      else params.delete("gen");
      params.delete("page");
    });

  return (
    <section aria-label={t("listAria")}>
      <div className="rounded-2xl border bg-card/40 p-4">
        <ListFilters
          query={query}
          type={type}
          generation={generation}
          onQueryChange={setQuery}
          onTypeChange={setType}
          onGenerationChange={setGeneration}
          onClear={clearFilters}
          hasActiveFilters={hasActiveFilters}
        />
        {hasActiveFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
            <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
              {tFilters("activeFilters")}
            </span>
            {query && <FilterChip label={`“${query}”`} onRemove={() => setQuery("")} />}
            {type && <FilterChip label={labels.types[type]} onRemove={() => setType(null)} />}
            {generation && (
              <FilterChip
                label={labels.generations[generation]}
                onRemove={() => setGeneration(null)}
              />
            )}
          </div>
        )}
      </div>

      <div
        className="mt-5 flex items-baseline justify-between font-mono text-xs tracking-wider text-muted-foreground uppercase"
        role="status"
      >
        <p>
          <span className="font-semibold text-foreground">{filtered.length}</span>{" "}
          {filtered.length === index.length
            ? t("speciesRegistered")
            : filtered.length === 1
              ? t("matchOne")
              : t("matchMany")}
        </p>
        {totalPages > 1 && (
          <p>
            {t("pageWord")} <span className="font-semibold text-foreground">{currentPage}</span>{" "}
            {t("ofWord")} {totalPages}
          </p>
        )}
      </div>

      {pageItems.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="text-lg font-medium">{t("noResultsTitle")}</p>
          <p className="max-w-sm text-sm text-muted-foreground">{t("noResultsBody")}</p>
          <Button variant="outline" onClick={clearFilters}>
            {t("clearFilters")}
          </Button>
        </div>
      ) : (
        <ul className="mt-4 grid list-none grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {pageItems.map((pokemon) => (
            <li key={pokemon.id}>
              <PokemonCard pokemon={pokemon} queryString={queryString} />
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav aria-label={t("paginationAria")} className="mt-8 flex items-center justify-center gap-4">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setPage(currentPage - 1)}
          >
            {t("previous")}
          </Button>
          <span className="font-mono text-xs text-muted-foreground">
            {t("pageWord")} {currentPage} {t("ofWord")} {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => setPage(currentPage + 1)}
          >
            {t("next")}
          </Button>
        </nav>
      )}
    </section>
  );
}
