import { cn } from "@/lib/utils";

/** The wordmark as it is painted on the board behind the hosts. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("board block whitespace-nowrap leading-none", className)}>
      The <em>Indian</em>
      <br />
      AI Workshop
    </span>
  );
}
