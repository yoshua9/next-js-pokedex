// Small display helpers shared by list and detail views.

/** 25 → "0025". */
export function padDexNumber(id: number): string {
  return String(id).padStart(4, "0");
}

/** 25 → "#0025" (classic Pokédex numbering). */
export function formatPokedexId(id: number): string {
  return `#${padDexNumber(id)}`;
}

const GENERATION_ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

/** 1 → "I". Falls back to the arabic number for unexpected values. */
export function generationRoman(generation: number): string {
  return GENERATION_ROMAN[generation] ?? String(generation);
}
