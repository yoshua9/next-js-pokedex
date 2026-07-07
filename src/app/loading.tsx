import { Skeleton } from "@/components/ui/skeleton";
import { ListSkeleton } from "@/components/list-skeleton";

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 pb-16 sm:px-6">
      <div className="mb-8">
        <Skeleton className="h-3 w-56" />
        <Skeleton className="mt-3 h-10 w-64" />
        <Skeleton className="mt-4 h-4 w-full max-w-prose" />
      </div>
      <ListSkeleton />
    </main>
  );
}
