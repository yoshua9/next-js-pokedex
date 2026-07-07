import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder matching the filter panel + card grid geometry of the list. */
export function ListSkeleton() {
  return (
    <div aria-busy>
      <div className="rounded-2xl border bg-card/40 p-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Skeleton className="h-8 flex-1" />
          <Skeleton className="h-8 sm:w-44" />
          <Skeleton className="h-8 sm:w-48" />
        </div>
      </div>
      <Skeleton className="mt-5 h-4 w-48" />
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="overflow-hidden rounded-xl border bg-card/40">
            <div className="flex items-center justify-between px-3 pt-3">
              <Skeleton className="h-4 w-14" />
              <Skeleton className="h-4 w-12" />
            </div>
            <Skeleton className="mx-3 mt-1 aspect-square rounded-full" />
            <div className="border-t border-border/60 px-3 pt-2.5 pb-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-2 h-5 w-16 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
