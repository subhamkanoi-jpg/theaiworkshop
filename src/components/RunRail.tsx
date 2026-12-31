import type { CSSProperties } from "react";
import { RUN } from "@/config";
import { cn } from "@/lib/utils";

/**
 * The timed blocks of the day, one card per `RUN` entry. One column on a
 * phone, two on a tablet (an odd last card spans both), then one per block.
 */
export function RunRail({ className }: { className?: string }) {
  return (
    <ol
      className={cn(
        "grid gap-3 sm:grid-cols-2 lg:[grid-template-columns:repeat(var(--run-cols),minmax(0,1fr))]",
        className,
      )}
      style={{ "--run-cols": RUN.length } as CSSProperties}
    >
      {RUN.map(({ time, title }) => (
        <li
          key={time}
          className="slab flex items-center gap-4 px-4 py-3 sm:[&:last-child:nth-child(odd)]:col-span-2 lg:flex-col lg:items-start lg:gap-2 lg:py-5 lg:[&:last-child:nth-child(odd)]:col-span-1"
        >
          <span className="font-display font-extrabold w-20 text-3xl leading-none text-[#cf2230] tabular-nums">
            {time}
          </span>
          <span className="text-lg font-semibold leading-tight">{title}</span>
        </li>
      ))}
    </ol>
  );
}
