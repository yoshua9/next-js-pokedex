import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-8 pb-16 sm:px-6">
      <Skeleton className="h-5 w-36" />
      <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="rounded-2xl border bg-card/40 p-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-14" />
          </div>
          <Skeleton className="mt-2 aspect-square w-full rounded-full" />
        </div>
        <div className="flex flex-col gap-6">
          <div>
            <Skeleton className="h-3 w-32" />
            <Skeleton className="mt-3 h-10 w-56" />
            <div className="mt-3 flex gap-1.5">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </div>
          <div className="flex-1 rounded-2xl border bg-card/40 p-5">
            <Skeleton className="h-4 w-40" />
            <div className="mt-4 space-y-2.5">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-5 w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-6 rounded-2xl border bg-card/40 p-5">
        <Skeleton className="h-4 w-36" />
        <div className="mt-4 flex gap-3">
          <Skeleton className="h-44 w-32 rounded-xl" />
          <Skeleton className="h-44 w-32 rounded-xl" />
          <Skeleton className="h-44 w-32 rounded-xl" />
        </div>
      </div>
    </main>
  );
}
