// Pure filtering/search logic over the Pokémon index. No network: it runs
// client-side on every keystroke, so it must stay fast and side-effect free.

import type { PokemonIndexEntry, TypeName } from "./pokeapi/types";

export type PokemonFilters = {
  /** Free-text name search; expands matches to their whole evolution chain. */
  query?: string;
  type?: TypeName;
  generation?: number;
};

/**
 * Applies query + type + generation as an AND. The name query first selects
 * matching species, then expands to every species sharing their evolution
 * chain (e.g. "pikachu" also brings pichu and raichu); the other filters
 * narrow that result. Preserves the index order (sorted by id).
 */
export function filterPokemon(
  index: PokemonIndexEntry[],
  filters: PokemonFilters,
): PokemonIndexEntry[] {
  const query = filters.query?.trim().toLowerCase();
  let result = index;

  if (query) {
    const matchedChains = new Set(
      index.filter((p) => p.name.includes(query)).map((p) => p.chainId),
    );
    result = result.filter((p) => matchedChains.has(p.chainId));
  }
  if (filters.type) {
    result = result.filter((p) => p.types.includes(filters.type!));
  }
  if (filters.generation) {
    result = result.filter((p) => p.generation === filters.generation);
  }
  return result;
}
