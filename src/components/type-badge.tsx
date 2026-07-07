import type { TypeName } from "@/lib/pokeapi/types";

// Classic Pokémon type colors. Entity colors: fixed per type, always paired
// with the type's text label (never color alone). Labels come from the
// PokéAPI's localized `names` (see lib/pokeapi/labels.ts).
const TYPE_STYLES: Record<TypeName, { hex: string; darkText?: boolean }> = {
  normal: { hex: "#A8A77A", darkText: true },
  fire: { hex: "#EE8130" },
  water: { hex: "#6390F0" },
  electric: { hex: "#F7D02C", darkText: true },
  grass: { hex: "#7AC74C", darkText: true },
  ice: { hex: "#96D9D6", darkText: true },
  fighting: { hex: "#C22E28" },
  poison: { hex: "#A33EA1" },
  ground: { hex: "#E2BF65", darkText: true },
  flying: { hex: "#A98FF3", darkText: true },
  psychic: { hex: "#F95587" },
  bug: { hex: "#A6B91A", darkText: true },
  rock: { hex: "#B6A136", darkText: true },
  ghost: { hex: "#735797" },
  dragon: { hex: "#6F35FC" },
  dark: { hex: "#705746" },
  steel: { hex: "#B7B7CE", darkText: true },
  fairy: { hex: "#D685AD", darkText: true },
};

export function typeHex(type: TypeName | undefined): string {
  return type ? TYPE_STYLES[type].hex : TYPE_STYLES.normal.hex;
}

export function TypeBadge({ type, label }: { type: TypeName; label: string }) {
  const { hex, darkText } = TYPE_STYLES[type];
  return (
    <span
      className="inline-flex h-5 items-center rounded-full px-2 text-[11px] font-medium"
      style={{ backgroundColor: hex, color: darkText ? "#1c1917" : "#ffffff" }}
    >
      {label}
    </span>
  );
}
