import type { ApiLabels, PokemonStat } from "@/lib/pokeapi/types";
import { toDisplayName } from "@/lib/pokeapi/client";

// 255 is the historical base-stat ceiling; bars are a visual aid and the
// value is always shown as text (never color-only encoding).
const MAX_BASE_STAT = 255;

type Props = {
  stats: PokemonStat[];
  /** Accent color for the bar fill (the Pokémon's primary type color). */
  accentHex: string;
  /** Translated "Total" label (next-intl "Detail.totalStat"). */
  totalLabel: string;
  /** API-localized stat names (labels.stats). */
  statLabels: ApiLabels["stats"];
};

export function StatBars({ stats, accentHex, totalLabel, statLabels }: Props) {
  const total = stats.reduce((sum, stat) => sum + stat.value, 0);

  return (
    <dl>
      <div className="space-y-2.5">
        {stats.map((stat) => (
          <div key={stat.name} className="grid grid-cols-[7.5rem_2.5rem_1fr] items-center gap-3">
            <dt className="text-sm text-muted-foreground">
              {statLabels[stat.name] ?? toDisplayName(stat.name)}
            </dt>
            <dd className="text-right font-mono text-sm tabular-nums">{stat.value}</dd>
            <dd
              role="img"
              aria-label={`${stat.value} / ${MAX_BASE_STAT}`}
              className="h-2 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(100, (stat.value / MAX_BASE_STAT) * 100)}%`,
                  backgroundColor: accentHex,
                }}
              />
            </dd>
          </div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-[7.5rem_2.5rem_1fr] items-center gap-3 border-t pt-3">
        <dt className="text-sm font-medium">{totalLabel}</dt>
        <dd className="text-right font-mono text-sm font-medium tabular-nums">{total}</dd>
        <dd />
      </div>
    </dl>
  );
}
