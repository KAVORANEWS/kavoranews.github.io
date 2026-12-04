import { Skeleton } from "@/components/ui";

export default function SiteLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
        <Skeleton className="h-[22rem] w-full rounded-2xl sm:h-[26rem]" />
        <div className="space-y-4 rounded-2xl border border-line bg-surface p-5">
          <Skeleton className="h-3 w-24" />
          {[0, 1, 2].map((index) => (
            <div key={index} className="flex gap-3">
              <Skeleton className="h-16 w-24 shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          {[0, 1, 2].map((index) => (
            <div key={index} className="flex gap-5">
              <Skeleton className="h-32 w-52 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-3 py-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-5 w-4/5" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-52 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
