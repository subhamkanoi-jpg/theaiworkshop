import { hosts } from "@/config";
import { Pic } from "@/components/pop";
import { cn } from "@/lib/utils";

const LOOK = [
  { bg: "sc-sky", pic: "top-0 h-full w-auto", w: 400, h: 400 },
  { bg: "sc-marigold", pic: "top-[5%] h-[135%] w-auto", w: 444, h: 620 },
  { bg: "sc-red", pic: "bottom-0 h-[92%] w-auto", w: 464, h: 372 },
];

/** The three hosts as a player-select screen. Real portraits, cut out. */
export function Cast({ className }: { className?: string }) {
  return (
    <ul className={cn("grid grid-cols-3 gap-3 sm:gap-7", className)}>
      {hosts.map((host, i) => (
        <li key={host.name} className="slab overflow-hidden">
          <div
            className={cn(
              "relative isolate aspect-square overflow-hidden",
              LOOK[i].bg,
            )}
          >
            <Pic
              src={host.cut}
              alt={host.name}
              width={LOOK[i].w}
              height={LOOK[i].h}
              className={cn(
                "absolute left-1/2 max-w-none -translate-x-1/2",
                LOOK[i].pic,
              )}
            />
          </div>
          <div className="border-t-[3px] px-2 py-3 text-center sm:px-4 sm:py-4">
            <p className="font-display text-lg font-extrabold leading-none sm:text-3xl">
              {host.name.split(" ")[0]}
              <span className="hidden sm:inline"> {host.name.split(" ")[1]}</span>
            </p>
            <p className="mt-1 text-xs font-medium leading-snug sm:text-base">
              {host.role}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
