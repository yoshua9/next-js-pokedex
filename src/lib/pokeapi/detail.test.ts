import { describe, expect, it } from "vitest";
import { assemblePokemonDetail, buildEvolutionTree } from "./detail";
import type { ApiChainLink, ApiEvolutionChain, ApiPokemon, ApiPokemonSpecies } from "./types";

const species = (name: string, id: number) => ({
  name,
  url: `https://pokeapi.co/api/v2/pokemon-species/${id}/`,
});

const link = (name: string, id: number, evolvesTo: ApiChainLink[] = []): ApiChainLink => ({
  species: species(name, id),
  evolves_to: evolvesTo,
});

describe("buildEvolutionTree", () => {
  it("converts a branched chain into EvolutionNodes with display names", () => {
    const chain = link("eevee", 133, [link("vaporeon", 134), link("jolteon", 135)]);
    expect(buildEvolutionTree(chain)).toEqual({
      id: 133,
      name: "eevee",
      displayName: "Eevee",
      evolvesTo: [
        { id: 134, name: "vaporeon", displayName: "Vaporeon", evolvesTo: [] },
        { id: 135, name: "jolteon", displayName: "Jolteon", evolvesTo: [] },
      ],
    });
  });
});

describe("assemblePokemonDetail", () => {
  const apiPokemon: ApiPokemon = {
    id: 25,
    name: "pikachu",
    types: [{ slot: 1, type: { name: "electric", url: "https://pokeapi.co/api/v2/type/13/" } }],
    stats: [
      { base_stat: 35, stat: { name: "hp", url: "https://pokeapi.co/api/v2/stat/1/" } },
      { base_stat: 90, stat: { name: "speed", url: "https://pokeapi.co/api/v2/stat/6/" } },
    ],
  };
  const apiSpecies: ApiPokemonSpecies = {
    id: 25,
    name: "pikachu",
    generation: { name: "generation-i", url: "https://pokeapi.co/api/v2/generation/1/" },
    evolution_chain: { url: "https://pokeapi.co/api/v2/evolution-chain/10/" },
  };
  const apiChain: ApiEvolutionChain = {
    id: 10,
    chain: link("pichu", 172, [link("pikachu", 25, [link("raichu", 26)])]),
  };

  it("maps the raw API responses into a PokemonDetail", () => {
    const detail = assemblePokemonDetail(apiPokemon, apiSpecies, apiChain);
    expect(detail).toMatchObject({
      id: 25,
      name: "pikachu",
      displayName: "Pikachu",
      generation: 1,
      types: ["electric"],
      stats: [
        { name: "hp", value: 35 },
        { name: "speed", value: 90 },
      ],
    });
    expect(detail.imageUrl).toContain("/25.png");
    expect(detail.evolutionChain.name).toBe("pichu");
    expect(detail.evolutionChain.evolvesTo[0].evolvesTo[0].name).toBe("raichu");
  });

  it("orders types by slot and drops unknown type names", () => {
    const detail = assemblePokemonDetail(
      {
        ...apiPokemon,
        types: [
          { slot: 2, type: { name: "poison", url: "https://pokeapi.co/api/v2/type/4/" } },
          { slot: 1, type: { name: "grass", url: "https://pokeapi.co/api/v2/type/12/" } },
          { slot: 3, type: { name: "stellar", url: "https://pokeapi.co/api/v2/type/19/" } },
        ],
      },
      apiSpecies,
      apiChain,
    );
    expect(detail.types).toEqual(["grass", "poison"]);
  });
});
