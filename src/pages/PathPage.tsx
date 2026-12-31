import { PageHero } from "@/components/PageHero";
import { PastWorkshops } from "@/components/PastWorkshops";
import { QuoteBand } from "@/components/QuoteBand";
import { ReserveButton } from "@/components/ReserveButton";
import { SiteShell } from "@/components/SiteChrome";
import { Heading, Pic, Scene } from "@/components/pop";
import { BOOKING_CLOSED } from "@/config";
import { briefLoop } from "@/content/path";
import { usePageSeo } from "@/hooks/usePageSeo";

export default function PathPage() {
  usePageSeo("path");
  return (
    <SiteShell current="path">
      <PageHero
        bg="sc-red"
        crumb="Workshops"
        line="One project."
        tag="One Sunday"
        tone="tag-ink"
        picture={
          <div className="relative mx-auto h-64 w-full max-w-md sm:h-80">
            <Pic
              src="/pop/laptop.webp"
              width={551}
              height={410}
              eager
              className="absolute left-0 top-0 h-[62%] w-auto -rotate-6"
            />
            <Pic
              src="/pop/clapper.webp"
              width={378}
              height={411}
              eager
              className="absolute right-0 top-[4%] h-[56%] w-auto rotate-6"
            />
            <Pic
              src="/pop/robot.webp"
              width={385}
              height={473}
              eager
              className="absolute bottom-0 left-1/2 h-[66%] w-auto -translate-x-1/2"
            />
          </div>
        }
      >
        <p className="text-lg font-semibold sm:text-xl">
          Fifty people, tables of eight, one thing made each time.
        </p>
        {!BOOKING_CLOSED && <ReserveButton className="mt-6" />}
      </PageHero>

      <Scene bg="sc-stripes">
        <Heading light line="Three" tag="so far" tone="tag-ink" />
        <PastWorkshops className="mt-10" />
      </Scene>

      <Scene bg="sc-paper">
        <Heading line="How a Sunday" tag="works" tone="tag-blue" />
        <ol data-reveal-children className="mt-10 grid gap-3 sm:grid-cols-5">
          {briefLoop.map((step, i) => (
            <li
              key={step.title}
              className="slab flex items-center gap-4 px-4 py-3 sm:flex-col sm:items-start sm:py-5"
            >
              <span className="font-display font-extrabold text-4xl leading-none text-[#cf2230]">
                {i + 1}
              </span>
              <span className="text-lg font-semibold leading-tight">
                {step.title}
              </span>
            </li>
          ))}
        </ol>
      </Scene>

      <QuoteBand />
    </SiteShell>
  );
}
