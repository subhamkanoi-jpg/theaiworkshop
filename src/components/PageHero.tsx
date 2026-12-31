import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Tag } from "@/components/pop";
import { cn } from "@/lib/utils";

/** The opening scene of every inside page: two lines of type and a picture. */
export function PageHero({
  bg,
  crumb,
  line,
  tag,
  tone,
  picture,
  children,
}: {
  bg: string;
  crumb: string;
  line: string;
  tag?: string;
  tone?: string;
  picture?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section id="hero" className={cn("scene", bg, bg === "sc-red" && "text-white")}>
      <div
        className={cn(
          "mx-auto grid max-w-6xl items-center gap-10 px-4 pb-12 pt-6 sm:px-6 sm:pb-16",
          picture && "md:grid-cols-[1.25fr_1fr]",
        )}
      >
        <div>
          <Breadcrumbs items={[{ label: crumb }]} />
          <h1 className="pop text-[min(10.5vw,3rem)] sm:text-6xl lg:text-[4.4rem] lg:leading-[1.04]">
            {line}
            {tag && (
              <>
                {" "}
                <br />
                <Tag tone={tone} className="mt-2">
                  {tag}
                </Tag>
              </>
            )}
          </h1>
          {children && <div className="mt-6">{children}</div>}
        </div>
        {picture}
      </div>
    </section>
  );
}
