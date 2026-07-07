// Detail-page data: /pokemon/{id} + /pokemon-species/{id} + its
// /evolution-chain, mapped into the app's PokemonDetail shape.

import {
  fetchJson,
  idFromUrl,
  officialArtworkUrl,
  PokeApiNotFoundError,
  toDisplayName,
} from "./client";
import {
  TYPE_NAMES,
  type ApiChainLink,
  type ApiEvolutionChain,
  type ApiPokemon,
  type ApiPokemonSpecies,
  type EvolutionNode,
  type PokemonDetail,
  type TypeName,
} from "./types";

/** Converts a raw chain link tree into UI-ready EvolutionNodes. */
export function buildEvolutionTree(link: ApiChainLink): EvolutionNode {
  return {
    id: idFromUrl(link.species.url),
    name: link.species.name,
    displayName: toDisplayName(link.species.name),
    evolvesTo: link.evolves_to.map(buildEvolutionTree),
  };
}

/** Pure assembly of the three API responses into a PokemonDetail (testable). */
export function assemblePokemonDetail(
  pokemon: ApiPokemon,
  species: ApiPokemonSpecies,
  chain: ApiEvolutionChain,
): PokemonDetail {
  const knownTypes = new Set<string>(TYPE_NAMES);
  const types = [...pokemon.types]
    .sort((a, b) => a.slot - b.slot)
    .map((t) => t.type.name)
    .filter((name): name is TypeName => knownTypes.has(name));

  return {
    id: species.id,
    name: species.name,
    displayName: toDisplayName(species.name),
    generation: idFromUrl(species.generation.url),
    types,
    imageUrl: officialArtworkUrl(species.id),
    stats: pokemon.stats.map((s) => ({ name: s.stat.name, value: s.base_stat })),
    evolutionChain: buildEvolutionTree(chain.chain),
  };
}

/** Fetches everything the detail page needs; null when the id does not exist. */
export async function getPokemonDetail(id: number): Promise<PokemonDetail | null> {
  try {
    const [pokemon, species] = await Promise.all([
      fetchJson<ApiPokemon>(`/pokemon/${id}`),
      fetchJson<ApiPokemonSpecies>(`/pokemon-species/${id}`),
    ]);
    const chain = await fetchJson<ApiEvolutionChain>(
      `/evolution-chain/${idFromUrl(species.evolution_chain.url)}`,
    );
    return assemblePokemonDetail(pokemon, species, chain);
  } catch (error) {
    if (error instanceof PokeApiNotFoundError) {
      return null;
    }
    throw error;
  }
}
