import { cn } from "@/lib/utils";

/** Small mono chip used for dex data (Nº, generation) on cards and panels. */
export function DexChip({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "rounded-md border bg-background/60 px-1.5 py-0.5 font-mono text-[10px]",
        className,
      )}
    >
      {children}
    </span>
  );
}
