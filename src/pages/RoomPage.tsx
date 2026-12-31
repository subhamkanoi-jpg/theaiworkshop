import { Cast } from "@/components/Cast";
import { PageHero } from "@/components/PageHero";
import { QuoteBand } from "@/components/QuoteBand";
import { SiteShell } from "@/components/SiteChrome";
import { Heading, Pic, Print, Scene, Win } from "@/components/pop";
import { junePhotos } from "@/config";
import { usePageSeo } from "@/hooks/usePageSeo";

/** Sites people put online at the June 2026 workshop. */
const portfolio = [
  { src: "/portfolio/ur-hospitality.webp", name: "UR Hospitality" },
  { src: "/portfolio/shreejee-infotech.webp", name: "Shreejee Infotech" },
  { src: "/portfolio/amos-aerospace.webp", name: "Amos Aerospace" },
  { src: "/portfolio/aakash-damani.webp", name: "Aakash Damani" },
];

const [group, demo, trio, room, table] = junePhotos;

export default function RoomPage() {
  usePageSeo("room");
  return (
    <SiteShell current="room">
      <PageHero
        bg="sc-green"
        crumb="The room"
        line="Real room."
        tag="Real people"
        tone="tag-ink"
        picture={
          <Print
            {...group}
            tilt={2}
            className="mx-auto aspect-[4/3] w-full max-w-xl"
          />
        }
      >
        <p className="text-lg font-semibold sm:text-xl">
          Our first workshop, Salt Lake, June 2026.
        </p>
      </PageHero>

      <Scene bg="sc-mat">
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-7 lg:grid-cols-4">
          <figure className="print col-span-2 row-span-2 aspect-[9/14] lg:aspect-auto">
            <video
              controls
              playsInline
              preload="none"
              poster="/meetup1/recap-poster.jpg"
              aria-label="Recap of the June 2026 workshop"
            >
              <source src="/meetup1/recap.mp4" type="video/mp4" />
            </video>
          </figure>
          <Print {...demo} tilt={2} className="aspect-[3/4]" />
          <Print {...trio} tilt={-2} className="aspect-[3/4]" />
          <Print {...room} tilt={-1.5} className="aspect-[3/4]" />
          <Print {...table} tilt={1.5} className="aspect-[3/4]" />
        </div>
      </Scene>

      <Scene bg="sc-sky">
        <Heading line="Made" tag="that Sunday" />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 sm:gap-7">
          {portfolio.map((site) => (
            <li key={site.src}>
              <Win title={site.name}>
                <Pic
                  src={site.src}
                  alt={`The ${site.name} website, made at the workshop`}
                  width={1100}
                  height={688}
                  className="h-auto w-full"
                />
              </Win>
            </li>
          ))}
        </ul>
      </Scene>

      <Scene bg="sc-gingham">
        <Heading line="Your" tag="hosts" />
        <Cast className="mt-10" />
      </Scene>

      <QuoteBand />
    </SiteShell>
  );
}
