// HTTP access to the PokéAPI + pure helpers shared by the data layer.

const BASE_URL = "https://pokeapi.co/api/v2";
const ARTWORK_BASE_URL =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork";

const DEFAULT_RETRIES = 3;
const DEFAULT_RETRY_DELAY_MS = 300;
/** One day: PokéAPI data is almost static. */
const REVALIDATE_SECONDS = 86400;

export class PokeApiNotFoundError extends Error {
  constructor(path: string) {
    super(`PokéAPI: resource not found (${path})`);
    this.name = "PokeApiNotFoundError";
  }
}

type FetchJsonOptions = {
  retries?: number;
  retryDelayMs?: number;
};

/**
 * GET against the PokéAPI with retries + exponential backoff on network
 * errors, 5xx or 429. A 404 throws PokeApiNotFoundError without retrying.
 */
export async function fetchJson<T>(path: string, options: FetchJsonOptions = {}): Promise<T> {
  const { retries = DEFAULT_RETRIES, retryDelayMs = DEFAULT_RETRY_DELAY_MS } = options;
  let lastError: unknown;

  for (let attempt = 0; attempt < retries; attempt++) {
    if (attempt > 0) {
      await sleep(retryDelayMs * 2 ** (attempt - 1));
    }

    let response: Response;
    try {
      response = await fetch(`${BASE_URL}${path}`, {
        next: { revalidate: REVALIDATE_SECONDS },
      });
    } catch (error) {
      lastError = error;
      continue;
    }

    if (response.ok) {
      return (await response.json()) as T;
    }
    if (response.status === 404) {
      throw new PokeApiNotFoundError(path);
    }
    lastError = new Error(`PokéAPI responded ${response.status} for ${path}`);
    if (response.status < 500 && response.status !== 429) {
      throw lastError;
    }
  }

  throw lastError;
}

/** Official artwork URL; built from the id, no extra requests needed. */
export function officialArtworkUrl(id: number): string {
  return `${ARTWORK_BASE_URL}/${id}.png`;
}

/** Extracts the trailing numeric id from a PokéAPI resource URL. */
export function idFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/);
  if (!match) {
    throw new Error(`PokéAPI URL without id: ${url}`);
  }
  return Number(match[1]);
}

/** "mr-mime" → "Mr Mime" */
export function toDisplayName(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Async map() with a cap on simultaneous tasks; preserves input order. */
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;

  const worker = async () => {
    while (nextIndex < items.length) {
      const index = nextIndex++;
      results[index] = await fn(items[index]);
    }
  };

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
