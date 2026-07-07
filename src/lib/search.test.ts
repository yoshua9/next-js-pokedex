import { describe, expect, it } from "vitest";
import { filterPokemon } from "./search";
import type { PokemonIndexEntry, TypeName } from "./pokeapi/types";

const entry = (
  id: number,
  name: string,
  types: TypeName[],
  generation: number,
  chainId: number,
): PokemonIndexEntry => ({
  id,
  name,
  displayName: name.charAt(0).toUpperCase() + name.slice(1),
  types,
  generation,
  chainId,
});

// Small fixture: the Pikachu chain spans gens 1-2, plus two unrelated species.
const index: PokemonIndexEntry[] = [
  entry(1, "bulbasaur", ["grass", "poison"], 1, 1),
  entry(25, "pikachu", ["electric"], 1, 10),
  entry(26, "raichu", ["electric"], 1, 10),
  entry(128, "tauros", ["normal"], 1, -128),
  entry(172, "pichu", ["electric"], 2, 10),
];

describe("filterPokemon", () => {
  it('searching "pikachu" includes pichu and raichu (same evolution chain)', () => {
    const result = filterPokemon(index, { query: "pikachu" });
    expect(result.map((p) => p.name)).toEqual(["pikachu", "raichu", "pichu"]);
  });

  it("matches partial queries case-insensitively", () => {
    const result = filterPokemon(index, { query: "PIKA" });
    expect(result.map((p) => p.name)).toEqual(["pikachu", "raichu", "pichu"]);
  });

  it("search and type filter combine (AND)", () => {
    // The chain expansion brings pichu/pikachu/raichu; grass excludes them all.
    expect(filterPokemon(index, { query: "pika", type: "grass" })).toEqual([]);
    const electric = filterPokemon(index, { query: "pika", type: "electric" });
    expect(electric.map((p) => p.name)).toEqual(["pikachu", "raichu", "pichu"]);
  });

  it("generation filter returns only that generation", () => {
    const result = filterPokemon(index, { generation: 2 });
    expect(result.map((p) => p.name)).toEqual(["pichu"]);
  });

  it("no filters returns the full index sorted by id", () => {
    expect(filterPokemon(index, {})).toEqual(index);
  });

  it("query with no matches returns an empty list", () => {
    expect(filterPokemon(index, { query: "charizard" })).toEqual([]);
  });
});
