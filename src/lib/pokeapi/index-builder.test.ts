import { describe, expect, it } from "vitest";
import { buildIndexEntries, flattenChainSpecies } from "./index-builder";
import type { ApiChainLink, ApiGeneration, TypeName } from "./types";

const species = (name: string, id: number) => ({
  name,
  url: `https://pokeapi.co/api/v2/pokemon-species/${id}/`,
});

const link = (name: string, id: number, evolvesTo: ApiChainLink[] = []): ApiChainLink => ({
  species: species(name, id),
  evolves_to: evolvesTo,
});

describe("flattenChainSpecies", () => {
  it("flattens a linear chain (pichu → pikachu → raichu)", () => {
    const chain = link("pichu", 172, [link("pikachu", 25, [link("raichu", 26)])]);
    expect(flattenChainSpecies(chain)).toEqual([
      { id: 172, name: "pichu" },
      { id: 25, name: "pikachu" },
      { id: 26, name: "raichu" },
    ]);
  });

  it("flattens branched chains (eevee and its evolutions)", () => {
    const chain = link("eevee", 133, [
      link("vaporeon", 134),
      link("jolteon", 135),
      link("flareon", 136),
    ]);
    const ids = flattenChainSpecies(chain).map((s) => s.id);
    expect(ids).toEqual([133, 134, 135, 136]);
  });

  it("keeps a species without evolutions alone in its chain", () => {
    expect(flattenChainSpecies(link("tauros", 128))).toEqual([{ id: 128, name: "tauros" }]);
  });
});

describe("buildIndexEntries", () => {
  const generations: ApiGeneration[] = [
    { id: 1, names: [], pokemon_species: [species("pikachu", 25), species("bulbasaur", 1)] },
    { id: 2, names: [], pokemon_species: [species("pichu", 172)] },
  ];
  const typesByPokemonId = new Map<number, TypeName[]>([
    [1, ["grass", "poison"]],
    [25, ["electric"]],
    [172, ["electric"]],
  ]);
  const chainIdBySpeciesId = new Map<number, number>([
    [25, 10],
    [172, 10],
    [1, 1],
  ]);

  it("combines generation, types and chain into entries sorted by id", () => {
    const entries = buildIndexEntries({ generations, typesByPokemonId, chainIdBySpeciesId });
    expect(entries).toEqual([
      {
        id: 1,
        name: "bulbasaur",
        displayName: "Bulbasaur",
        types: ["grass", "poison"],
        generation: 1,
        chainId: 1,
      },
      {
        id: 25,
        name: "pikachu",
        displayName: "Pikachu",
        types: ["electric"],
        generation: 1,
        chainId: 10,
      },
      {
        id: 172,
        name: "pichu",
        displayName: "Pichu",
        types: ["electric"],
        generation: 2,
        chainId: 10,
      },
    ]);
  });

  it("gives a species without a known chain a unique (negative) chainId", () => {
    const entries = buildIndexEntries({
      generations: [{ id: 1, names: [], pokemon_species: [species("mew", 151)] }],
      typesByPokemonId: new Map([[151, ["psychic"] as TypeName[]]]),
      chainIdBySpeciesId: new Map(),
    });
    expect(entries[0].chainId).toBe(-151);
  });

  it("gives a species without known types an empty list", () => {
    const entries = buildIndexEntries({
      generations: [{ id: 1, names: [], pokemon_species: [species("missingno", 999)] }],
      typesByPokemonId: new Map(),
      chainIdBySpeciesId: new Map(),
    });
    expect(entries[0].types).toEqual([]);
  });
});
