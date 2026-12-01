import { cn } from "@/lib/utils";

/** A grey placeholder block that pulses while content loads. Still (no pulse) when the person prefers reduced motion. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-lg bg-foreground/10 motion-reduce:animate-none", className)} />;
}

/** Text-shaped lines: the last one shorter, like a real paragraph. */
export function SkeletonLines({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("space-y-2.5", className)}>
      {Array.from({ length: lines }, (_, i) => <Skeleton key={i} className={cn("h-3.5", i === lines - 1 ? "w-2/3" : "w-full")} />)}
    </div>
  );
}
