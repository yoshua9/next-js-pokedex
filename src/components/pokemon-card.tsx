"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { officialArtworkUrl } from "@/lib/pokeapi/client";
import type { PokemonIndexEntry } from "@/lib/pokeapi/types";
import { generationRoman, padDexNumber } from "@/lib/format";
import { DexChip } from "@/components/dex-chip";
import { TypeBadge, typeHex } from "@/components/type-badge";
import { useApiLabels } from "@/components/locale-provider";

type Props = {
  pokemon: PokemonIndexEntry;
  /** Current list query string, propagated so the detail page can link back. */
  queryString?: string;
};

export function PokemonCard({ pokemon, queryString }: Props) {
  const labels = useApiLabels();
  const t = useTranslations("Detail");
  const href = queryString ? `/pokemon/${pokemon.id}?${queryString}` : `/pokemon/${pokemon.id}`;
  const aura = typeHex(pokemon.types[0]);

  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-xl border bg-gradient-to-b from-card to-card/30 transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[0_0_28px_-10px_var(--brand)] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="flex items-center justify-between px-3 pt-3">
        <DexChip className="text-muted-foreground">
          {t("dexNo")} {padDexNumber(pokemon.id)}
        </DexChip>
        <DexChip className="font-semibold">GEN {generationRoman(pokemon.generation)}</DexChip>
      </div>

      <div className="relative mx-3 mt-1 aspect-square">
        <div
          aria-hidden
          className="absolute inset-0 rounded-full"
          style={{ background: `radial-gradient(circle at 50% 55%, ${aura}2E 0%, transparent 70%)` }}
        />
        <Image
          src={officialArtworkUrl(pokemon.id)}
          alt=""
          fill
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 176px"
          className="object-contain p-2 transition-transform group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>

      <div className="mt-auto border-t border-border/60 px-3 pt-2.5 pb-3">
        <h3 className="text-sm font-semibold">{pokemon.displayName}</h3>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {pokemon.types.map((type) => (
            <TypeBadge key={type} type={type} label={labels.types[type]} />
          ))}
        </div>
      </div>
    </Link>
  );
}
