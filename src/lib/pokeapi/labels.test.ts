import { describe, expect, it } from "vitest";
import { buildLabels, fallbackLabels, localizedName } from "./labels";
import type { ApiName } from "./types";

function names(entries: Record<string, string>): ApiName[] {
  return Object.entries(entries).map(([language, name]) => ({
    name,
    language: { name: language, url: `https://pokeapi.co/api/v2/language/${language}/` },
  }));
}

const sources = {
  types: [
    { name: "fire", names: names({ es: "Fuego", en: "Fire" }) },
    { name: "water", names: names({ es: "Agua", en: "Water" }) },
  ],
  stats: [
    { name: "hp", names: names({ es: "PS", en: "HP" }) },
    { name: "special-attack", names: names({ es: "Ataque Especial", en: "Special Attack" }) },
  ],
  generations: [
    { name: "generation-i", names: names({ es: "Generación I", en: "Generation I" }) },
    { name: "generation-ii", names: names({ es: "Generación II", en: "Generation II" }) },
  ],
};

describe("localizedName", () => {
  it("picks the requested locale", () => {
    expect(localizedName(sources.types[0], "es")).toBe("Fuego");
    expect(localizedName(sources.types[0], "en")).toBe("Fire");
  });

  it("falls back to English when the locale is missing", () => {
    const resource = { name: "fire", names: names({ en: "Fire" }) };
    expect(localizedName(resource, "es")).toBe("Fire");
  });

  it("falls back to the prettified slug when no names exist", () => {
    const resource = { name: "special-attack", names: [] };
    expect(localizedName(resource, "es")).toBe("Special Attack");
  });
});

describe("buildLabels", () => {
  it("builds per-locale maps keyed by slug (types, stats) and number (generations)", () => {
    const es = buildLabels(sources, "es");
    expect(es.types.fire).toBe("Fuego");
    expect(es.stats["special-attack"]).toBe("Ataque Especial");
    expect(es.generations[2]).toBe("Generación II");

    const en = buildLabels(sources, "en");
    expect(en.types.water).toBe("Water");
    expect(en.generations[1]).toBe("Generation I");
  });
});

describe("fallbackLabels", () => {
  it("covers every type, stat and generation without touching the network", () => {
    const labels = fallbackLabels("es");
    expect(labels.types.fire).toBe("Fire");
    expect(labels.stats.hp).toBe("Hp");
    expect(labels.generations[9]).toBe("Generación 9");
    expect(Object.keys(labels.types)).toHaveLength(18);
    expect(Object.keys(labels.generations)).toHaveLength(9);
  });
});
