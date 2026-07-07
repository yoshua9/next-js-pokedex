// Builds the global Pokémon index: combines /generation, /type and
// /evolution-chain into a lightweight array suited for client-side
// filtering and searching.

import { fetchJson, idFromUrl, mapWithConcurrency, toDisplayName } from "./client";
import {
  GENERATION_COUNT,
  TYPE_NAMES,
  type ApiChainLink,
  type ApiEvolutionChain,
  type ApiGeneration,
  type ApiResourceList,
  type ApiType,
  type PokemonIndexEntry,
  type TypeName,
} from "./types";

const CONCURRENCY = 20;
/** Alternate forms (mega, regional…) have ids >= 10000 in /pokemon. */
const MAX_DEFAULT_FORM_ID = 10000;
const INDEX_TTL_MS = 24 * 60 * 60 * 1000;

/** Flattens a chain's evolves_to tree into the list of its species. */
export function flattenChainSpecies(link: ApiChainLink): { id: number; name: string }[] {
  const current = { id: idFromUrl(link.species.url), name: link.species.name };
  return [current, ...link.evolves_to.flatMap(flattenChainSpecies)];
}

type IndexSources = {
  generations: ApiGeneration[];
  typesByPokemonId: Map<number, TypeName[]>;
  chainIdBySpeciesId: Map<number, number>;
};

/** Assembles index entries from the three sources (pure, testable). */
export function buildIndexEntries(sources: IndexSources): PokemonIndexEntry[] {
  const { generations, typesByPokemonId, chainIdBySpeciesId } = sources;

  const entries: PokemonIndexEntry[] = generations.flatMap((generation) =>
    generation.pokemon_species.map((species) => {
      const id = idFromUrl(species.url);
      return {
        id,
        name: species.name,
        displayName: toDisplayName(species.name),
        types: typesByPokemonId.get(id) ?? [],
        generation: generation.id,
        // -id keeps the species alone in its own "chain" when the API has none.
        chainId: chainIdBySpeciesId.get(id) ?? -id,
      };
    }),
  );

  return entries.sort((a, b) => a.id - b.id);
}

async function fetchGenerations(): Promise<ApiGeneration[]> {
  const numbers = Array.from({ length: GENERATION_COUNT }, (_, i) => i + 1);
  return mapWithConcurrency(numbers, CONCURRENCY, (n) =>
    fetchJson<ApiGeneration>(`/generation/${n}`),
  );
}

async function fetchTypesByPokemonId(): Promise<Map<number, TypeName[]>> {
  const knownTypes = new Set<string>(TYPE_NAMES);
  const types = await mapWithConcurrency([...TYPE_NAMES], CONCURRENCY, (name) =>
    fetchJson<ApiType>(`/type/${name}`),
  );

  const map = new Map<number, TypeName[]>();
  for (const type of types) {
    if (!knownTypes.has(type.name)) continue;
    for (const { pokemon } of type.pokemon) {
      const id = idFromUrl(pokemon.url);
      // Default forms only: their /pokemon id matches the species id.
      if (id >= MAX_DEFAULT_FORM_ID) continue;
      map.set(id, [...(map.get(id) ?? []), type.name as TypeName]);
    }
  }
  return map;
}

async function fetchChainIdBySpeciesId(): Promise<Map<number, number>> {
  const list = await fetchJson<ApiResourceList>(`/evolution-chain?limit=1000`);
  const chainIds = list.results.map((chain) => idFromUrl(chain.url));
  const chains = await mapWithConcurrency(chainIds, CONCURRENCY, (id) =>
    fetchJson<ApiEvolutionChain>(`/evolution-chain/${id}`),
  );

  const map = new Map<number, number>();
  for (const chain of chains) {
    for (const species of flattenChainSpecies(chain.chain)) {
      map.set(species.id, chain.id);
    }
  }
  return map;
}

async function buildIndex(): Promise<PokemonIndexEntry[]> {
  const [generations, typesByPokemonId, chainIdBySpeciesId] = await Promise.all([
    fetchGenerations(),
    fetchTypesByPokemonId(),
    fetchChainIdBySpeciesId(),
  ]);
  return buildIndexEntries({ generations, typesByPokemonId, chainIdBySpeciesId });
}

// Module-level cache: a single build per process; concurrent requests await
// the same promise. On failure the promise is reset so the next request
// can retry.
let indexPromise: Promise<PokemonIndexEntry[]> | null = null;
let builtAt = 0;

export function getPokemonIndex(): Promise<PokemonIndexEntry[]> {
  if (indexPromise && Date.now() - builtAt > INDEX_TTL_MS) {
    // Index expired: rebuild in the background while still serving the old one.
    const fresh = buildIndex();
    fresh
      .then(() => {
        indexPromise = fresh;
        builtAt = Date.now();
      })
      .catch(() => {});
    builtAt = Date.now();
  }

  if (!indexPromise) {
    builtAt = Date.now();
    indexPromise = buildIndex().catch((error) => {
      indexPromise = null;
      throw error;
    });
  }
  return indexPromise;
}
