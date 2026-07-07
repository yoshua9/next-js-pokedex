import Image from "next/image";
import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";
import { officialArtworkUrl } from "@/lib/pokeapi/client";
import type { EvolutionNode } from "@/lib/pokeapi/types";
import { formatPokedexId } from "@/lib/format";

type ChainProps = {
  root: EvolutionNode;
  /** The Pokémon whose page we are on: highlighted and not a link. */
  currentId: number;
  /** List query string, preserved when navigating between evolutions. */
  queryString?: string;
  /** Localized label for the highlighted current Pokémon ("Actual"/"Current"). */
  currentLabel: string;
};

export function EvolutionChain({ root, currentId, queryString, currentLabel }: ChainProps) {
  return (
    <div className="overflow-x-auto pb-2">
      <ChainNode
        node={root}
        currentId={currentId}
        queryString={queryString}
        currentLabel={currentLabel}
      />
    </div>
  );
}

function ChainNode({
  node,
  currentId,
  queryString,
  currentLabel,
}: { node: EvolutionNode } & Omit<ChainProps, "root">) {
  return (
    <div className="flex w-max items-center gap-2 sm:gap-3">
      <SpeciesCard
        node={node}
        isCurrent={node.id === currentId}
        queryString={queryString}
        currentLabel={currentLabel}
      />
      {node.evolvesTo.length > 0 && (
        <>
          <ChevronRightIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          <div className="flex flex-col gap-3">
            {node.evolvesTo.map((child) => (
              <ChainNode
                key={child.id}
                node={child}
                currentId={currentId}
                queryString={queryString}
                currentLabel={currentLabel}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function SpeciesCard({
  node,
  isCurrent,
  queryString,
  currentLabel,
}: {
  node: EvolutionNode;
  isCurrent: boolean;
  queryString?: string;
  currentLabel: string;
}) {
  const content = (
    <>
      <div className="relative size-20 sm:size-24">
        <Image
          src={officialArtworkUrl(node.id)}
          alt=""
          fill
          sizes="96px"
          className="object-contain"
        />
      </div>
      <span className="font-mono text-[10px] text-muted-foreground">
        {formatPokedexId(node.id)}
      </span>
      <span className="text-sm font-medium">{node.displayName}</span>
      {isCurrent && (
        <span className="rounded-full bg-foreground px-2 py-0.5 font-mono text-[10px] tracking-wide text-background uppercase">
          {currentLabel}
        </span>
      )}
    </>
  );

  const baseClass = "flex w-28 flex-col items-center gap-1 rounded-xl border p-3 text-center sm:w-32";

  if (isCurrent) {
    return (
      <div aria-current="page" className={`${baseClass} border-foreground/40 bg-card shadow-sm`}>
        {content}
      </div>
    );
  }
  return (
    <Link
      href={queryString ? `/pokemon/${node.id}?${queryString}` : `/pokemon/${node.id}`}
      className={`${baseClass} bg-card transition-colors hover:border-foreground/25 hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none`}
    >
      {content}
    </Link>
  );
}
