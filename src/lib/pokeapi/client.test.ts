import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchJson,
  idFromUrl,
  mapWithConcurrency,
  officialArtworkUrl,
  PokeApiNotFoundError,
  toDisplayName,
} from "./client";

describe("idFromUrl", () => {
  it("extracts the trailing id from a PokéAPI resource URL", () => {
    expect(idFromUrl("https://pokeapi.co/api/v2/pokemon-species/25/")).toBe(25);
    expect(idFromUrl("https://pokeapi.co/api/v2/evolution-chain/67/")).toBe(67);
  });
});

describe("toDisplayName", () => {
  it("capitalizes simple slugs", () => {
    expect(toDisplayName("pikachu")).toBe("Pikachu");
  });

  it("turns hyphens into spaces capitalizing each word", () => {
    expect(toDisplayName("mr-mime")).toBe("Mr Mime");
  });
});

describe("officialArtworkUrl", () => {
  it("builds the official artwork URL from the id", () => {
    expect(officialArtworkUrl(25)).toBe(
      "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png",
    );
  });
});

describe("mapWithConcurrency", () => {
  it("returns results in input order", async () => {
    const items = [30, 10, 20];
    const results = await mapWithConcurrency(items, 2, async (ms) => {
      await new Promise((r) => setTimeout(r, ms));
      return ms * 2;
    });
    expect(results).toEqual([60, 20, 40]);
  });

  it("never runs more simultaneous tasks than the limit", async () => {
    let active = 0;
    let maxActive = 0;
    await mapWithConcurrency([1, 2, 3, 4, 5, 6], 2, async () => {
      active++;
      maxActive = Math.max(maxActive, active);
      await new Promise((r) => setTimeout(r, 5));
      active--;
    });
    expect(maxActive).toBeLessThanOrEqual(2);
  });
});

describe("fetchJson", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("retries on a 500 and returns the JSON once the API recovers", async () => {
    let calls = 0;
    vi.stubGlobal("fetch", async () => {
      calls++;
      if (calls < 3) return new Response("boom", { status: 500 });
      return Response.json({ name: "pikachu" });
    });

    const data = await fetchJson<{ name: string }>("/pokemon/25", {
      retryDelayMs: 0,
    });
    expect(data.name).toBe("pikachu");
    expect(calls).toBe(3);
  });

  it("throws PokeApiNotFoundError on a 404 without retrying", async () => {
    let calls = 0;
    vi.stubGlobal("fetch", async () => {
      calls++;
      return new Response("not found", { status: 404 });
    });

    await expect(fetchJson("/pokemon/99999", { retryDelayMs: 0 })).rejects.toBeInstanceOf(
      PokeApiNotFoundError,
    );
    expect(calls).toBe(1);
  });

  it("exhausts retries and propagates the last error", async () => {
    let calls = 0;
    vi.stubGlobal("fetch", async () => {
      calls++;
      return new Response("boom", { status: 503 });
    });

    await expect(fetchJson("/pokemon/25", { retryDelayMs: 0 })).rejects.toThrow(/503/);
    expect(calls).toBe(3);
  });
});
