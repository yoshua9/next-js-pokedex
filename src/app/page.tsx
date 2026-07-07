import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { getPokemonIndex } from "@/lib/pokeapi/index-builder";
import { GENERATION_COUNT, TYPE_NAMES } from "@/lib/pokeapi/types";
import { generationRoman } from "@/lib/format";
import { PokemonList } from "@/components/pokemon-list";
import { ListSkeleton } from "@/components/list-skeleton";

export default async function HomePage() {
  const [index, t] = await Promise.all([getPokemonIndex(), getTranslations("Home")]);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 pb-16 sm:px-6">
      <header className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="flex items-center gap-2 font-mono text-xs tracking-[0.25em] uppercase">
            <span aria-hidden className="size-1.5 rounded-full bg-brand" />
            <span className="text-brand">{t("nationalDex")}</span>
            <span className="text-muted-foreground">
              / {index.length} {t("species")}
            </span>
          </p>
          <h1 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">
            Poké<span className="text-brand">dex</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            {t("heroDescription")}
          </p>
        </div>

        <dl className="flex w-fit divide-x divide-border self-start rounded-xl border bg-card/60">
          <div className="px-5 py-3">
            <dt className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
              {t("typesTile")}
            </dt>
            <dd className="mt-1 text-xl font-semibold">{TYPE_NAMES.length}</dd>
          </div>
          <div className="px-5 py-3">
            <dt className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
              {t("generationsTile")}
            </dt>
            <dd className="mt-1 text-xl font-semibold">{generationRoman(GENERATION_COUNT)}</dd>
          </div>
          <div className="px-5 py-3">
            <dt className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
              {t("totalTile")}
            </dt>
            <dd className="mt-1 text-xl font-semibold">
              <span className="rounded bg-brand px-1.5 font-mono text-background">
                {index.length}
              </span>
            </dd>
          </div>
        </dl>
      </header>

      <Suspense fallback={<ListSkeleton />}>
        <PokemonList index={index} />
      </Suspense>
    </main>
  );
}
