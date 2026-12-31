import { Pic } from "@/components/pop";
import { archive } from "@/content/path";
import { cn } from "@/lib/utils";

const card =
  "slab flex h-full items-center gap-4 p-4 sm:flex-col sm:p-6 sm:text-center";

/** The public workshops so far, one card each. */
export function PastWorkshops({ className }: { className?: string }) {
  return (
    <ul
      data-reveal-children
      className={cn("grid gap-4 sm:grid-cols-3 sm:gap-6", className)}
    >
      {archive.map((event) => {
        const inside = (
          <>
            <Pic
              src={event.picture}
              width={400}
              height={400}
              className="h-24 w-28 flex-none object-contain sm:h-36 sm:w-full"
            />
            <div>
              <p className="text-sm font-semibold">{event.when}</p>
              <h3 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">
                {event.title}
              </h3>
              <p className="font-medium">{event.made}</p>
            </div>
          </>
        );
        return (
          <li key={event.title}>
            {event.href ? (
              <a
                href={event.href}
                className={cn(card, "transition-transform hover:-translate-y-1")}
              >
                {inside}
              </a>
            ) : (
              <div className={card}>{inside}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
