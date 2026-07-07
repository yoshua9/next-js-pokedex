// App domain types + minimal raw PokéAPI types (only the fields we consume).

export const TYPE_NAMES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
] as const;

export type TypeName = (typeof TYPE_NAMES)[number];

export const GENERATION_COUNT = 9;

/** The six base stats every Pokémon carries, in canonical order. */
export const STAT_NAMES = [
  "hp",
  "attack",
  "defense",
  "special-attack",
  "special-defense",
  "speed",
] as const;

/**
 * UI labels for API-sourced data, localized through the API's own `names`
 * arrays (one entry per language on /type, /stat and /generation).
 */
export type ApiLabels = {
  types: Record<TypeName, string>;
  stats: Record<string, string>;
  generations: Record<number, string>;
};

/** Lightweight global index entry: the minimum needed to list, filter and search. */
export type PokemonIndexEntry = {
  id: number;
  name: string;
  displayName: string;
  types: TypeName[];
  generation: number;
  /** Evolution chain id; negative (-id) when the species has no known chain. */
  chainId: number;
};

export type PokemonStat = {
  name: string;
  value: number;
};

/** Evolution tree normalized for the UI (supports branched chains like Eevee). */
export type EvolutionNode = {
  id: number;
  name: string;
  displayName: string;
  evolvesTo: EvolutionNode[];
};

export type PokemonDetail = {
  id: number;
  name: string;
  displayName: string;
  generation: number;
  types: TypeName[];
  imageUrl: string;
  stats: PokemonStat[];
  evolutionChain: EvolutionNode;
};

// ---- Raw PokéAPI types ----

export type ApiResource = {
  name: string;
  url: string;
};

/** Localized name entry present on most PokéAPI resources. */
export type ApiName = {
  name: string;
  language: ApiResource;
};

export type ApiGeneration = {
  id: number;
  names: ApiName[];
  pokemon_species: ApiResource[];
};

export type ApiResourceList = {
  count: number;
  results: ApiResource[];
};

export type ApiType = {
  name: string;
  names: ApiName[];
  pokemon: { pokemon: ApiResource }[];
};

export type ApiStat = {
  name: string;
  names: ApiName[];
};

export type ApiChainLink = {
  species: ApiResource;
  evolves_to: ApiChainLink[];
};

export type ApiEvolutionChain = {
  id: number;
  chain: ApiChainLink;
};

export type ApiPokemon = {
  id: number;
  name: string;
  types: { slot: number; type: ApiResource }[];
  stats: { base_stat: number; stat: ApiResource }[];
};

export type ApiPokemonSpecies = {
  id: number;
  name: string;
  generation: ApiResource;
  evolution_chain: { url: string };
};
