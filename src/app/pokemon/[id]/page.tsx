import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getPokemonDetail } from "@/lib/pokeapi/detail";
import { getApiLabels } from "@/lib/pokeapi/labels";
import { formatPokedexId, generationRoman, padDexNumber } from "@/lib/format";
import { getLocale } from "@/lib/i18n/server";
import { DexChip } from "@/components/dex-chip";
import { EvolutionChain } from "@/components/evolution-chain";
import { StatBars } from "@/components/stat-bars";
import { TypeBadge, typeHex } from "@/components/type-badge";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Only the list's own params travel back and forth between list and detail.
const LIST_PARAM_KEYS = ["q", "type", "gen", "page"] as const;

function listQueryString(searchParams: Record<string, string | string[] | undefined>): string {
  const params = new URLSearchParams();
  for (const key of LIST_PARAM_KEYS) {
    const value = searchParams[key];
    if (typeof value === "string" && value) params.set(key, value);
  }
  return params.toString();
}

function parseId(rawId: string): number | null {
  return /^\d+$/.test(rawId) ? Number(rawId) : null;
}

function PanelHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
      <span aria-hidden className="size-1.5 rounded-full bg-brand" />
      {children}
    </h2>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const id = parseId((await params).id);
  const detail = id ? await getPokemonDetail(id) : null;
  return { title: detail ? `${detail.displayName} · Pokédex` : "Pokédex" };
}

export default async function PokemonDetailPage({ params, searchParams }: PageProps) {
  const id = parseId((await params).id);
  if (!id) notFound();

  const [detail, locale] = await Promise.all([getPokemonDetail(id), getLocale()]);
  if (!detail) notFound();

  const [labels, t] = await Promise.all([getApiLabels(locale), getTranslations("Detail")]);
  const queryString = listQueryString(await searchParams);
  const accent = typeHex(detail.types[0]);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-8 pb-16 sm:px-6">
      <Link
        href={queryString ? `/?${queryString}` : "/"}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        {t("backToList")}
      </Link>

      <section className="mt-6 grid gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="relative flex flex-col overflow-hidden rounded-2xl border bg-gradient-to-b from-card to-card/30 p-4">
          <div className="flex items-center justify-between">
            <DexChip className="text-muted-foreground">
              {t("dexNo")} {padDexNumber(detail.id)}
            </DexChip>
            <DexChip className="font-semibold">GEN {generationRoman(detail.generation)}</DexChip>
          </div>
          <span
            aria-hidden
            className="absolute right-3 bottom-1 font-mono text-6xl font-bold text-foreground/[0.05] select-none sm:text-7xl"
          >
            {formatPokedexId(detail.id)}
          </span>
          <div className="relative my-auto aspect-square">
            <div
              aria-hidden
              className="absolute inset-4 rounded-full"
              style={{
                background: `radial-gradient(circle at 50% 55%, ${accent}38 0%, transparent 70%)`,
              }}
            />
            <Image
              src={detail.imageUrl}
              alt={detail.displayName}
              fill
              priority
              sizes="(max-width: 768px) 90vw, 420px"
              className="object-contain p-6"
            />
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <p className="font-mono text-xs tracking-[0.25em] text-muted-foreground uppercase">
              {t("speciesEntry")}
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
              {detail.displayName}
            </h1>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {detail.types.map((type) => (
                <TypeBadge key={type} type={type} label={labels.types[type]} />
              ))}
            </div>
          </div>

          <div className="flex-1 rounded-2xl border bg-card/40 p-5">
            <PanelHeading>{t("baseStats")}</PanelHeading>
            <div className="mt-4">
              <StatBars
                stats={detail.stats}
                accentHex={accent}
                totalLabel={t("totalStat")}
                statLabels={labels.stats}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border bg-card/40 p-4 sm:p-5">
        <PanelHeading>{t("evolutionLine")}</PanelHeading>
        <div className="mt-4">
          <EvolutionChain
            root={detail.evolutionChain}
            currentId={detail.id}
            queryString={queryString}
            currentLabel={t("current")}
          />
        </div>
      </section>
    </main>
  );
}
