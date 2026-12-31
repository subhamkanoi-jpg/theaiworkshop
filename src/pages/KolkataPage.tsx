import { ArrowRight, MapPin } from "lucide-react";
import { Faqs } from "@/components/Faqs";
import { PageHero } from "@/components/PageHero";
import { QuoteBand } from "@/components/QuoteBand";
import { ReserveButton } from "@/components/ReserveButton";
import { SiteShell } from "@/components/SiteChrome";
import { Heading, Pic, Scene, Tag } from "@/components/pop";
import {
  BOOKING_CLOSED,
  CORPORATE,
  WORKSHOP_DATE_SHORT,
  WORKSHOP_TITLE,
  workshopContent,
} from "@/config";
import { usePageSeo } from "@/hooks/usePageSeo";
import { LOCAL } from "@/seo/local";

const doors = [
  {
    who: "Your team",
    what: CORPORATE.sub,
    href: "/#quote",
    link: "Get a quote",
    src: "/pop/hr.webp",
    w: 280,
    h: 877,
    bg: "sc-marigold",
  },
  {
    who: "Just you",
    what: BOOKING_CLOSED
      ? "Sunday workshops in Salt Lake. No new date yet."
      : `${WORKSHOP_DATE_SHORT}: ${WORKSHOP_TITLE}`,
    href: BOOKING_CLOSED ? "/path" : "/workshop",
    link: BOOKING_CLOSED ? "Past workshops" : "See the workshop",
    src: "/pop/support.webp",
    w: 489,
    h: 868,
    bg: "sc-red",
  },
];

export default function KolkataPage() {
  usePageSeo("kolkata");
  return (
    <SiteShell current="kolkata">
      <PageHero bg="sc-sky" crumb="Learn AI in Kolkata" line="Learn AI" tag="in Kolkata">
        <p className="text-lg font-semibold sm:text-xl">
          In person. In plain words. No coding.
        </p>
        {!BOOKING_CLOSED && <ReserveButton className="mt-6" />}
      </PageHero>
      <Pic
        src="/pop/city.webp"
        alt="Illustration of Kolkata: Howrah Bridge, the river, a yellow taxi and a tram"
        width={1440}
        height={720}
        eager
        className="h-56 w-full object-cover object-bottom sm:h-[26rem]"
      />
      <div className="checks" aria-hidden />

      <Scene bg="sc-cream">
        <Heading line="Who is" tag="it for?" tone="tag-blue" />
        <ul className="mt-10 grid gap-5 md:grid-cols-2 md:gap-8">
          {doors.map((door) => (
            <li key={door.who}>
              <a
                href={door.href}
                className="slab group grid h-full grid-cols-[2fr_3fr] overflow-hidden"
              >
                <span className={`relative isolate block min-h-56 overflow-hidden sm:min-h-72 ${door.bg}`}>
                  <Pic
                    src={door.src}
                    width={door.w}
                    height={door.h}
                    className="absolute left-1/2 top-4 h-[145%] w-auto max-w-none -translate-x-1/2 transition-transform duration-300 group-hover:-translate-y-2"
                  />
                </span>
                <span className="flex flex-col justify-center gap-3 p-4 sm:p-7">
                  <span className="font-display text-3xl font-extrabold leading-none sm:text-4xl">
                    {door.who}
                  </span>
                  <span className="font-medium leading-snug sm:text-lg">{door.what}</span>
                  <span className="inline-flex items-center gap-2 font-semibold underline underline-offset-4">
                    {door.link} <ArrowRight className="size-5" />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Scene>

      <Scene bg="sc-paper">
        <div className="grid items-center gap-10 md:grid-cols-[1fr_1.2fr]">
          <Pic
            src="/pop/letterbox.webp"
            width={490}
            height={778}
            className="mx-auto h-auto w-44 md:w-72"
          />
          <div className="slab p-6 sm:p-9">
            <h2>
              <Tag className="text-3xl sm:text-4xl">Find us</Tag>
            </h2>
            <address className="mt-5 text-lg font-medium not-italic leading-relaxed">
              <strong>{LOCAL.venueName}</strong>
              <br />
              {LOCAL.areaLine}
              <br />
              <a className="underline underline-offset-4" href={`tel:${LOCAL.phoneTel}`}>
                {LOCAL.phoneDisplay}
              </a>
              <br />
              <a className="break-words underline underline-offset-4" href={`mailto:${LOCAL.email}`}>
                {LOCAL.email}
              </a>
            </address>
            <a
              href={LOCAL.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm mt-5"
            >
              <MapPin className="size-5" /> Open the map
            </a>
          </div>
        </div>
      </Scene>

      {!BOOKING_CLOSED && (
        <Scene bg="sc-green" className="max-w-3xl">
          <Heading light line="Getting there" />
          <div className="mt-9">
            <Faqs items={workshopContent.localFaqs} />
          </div>
        </Scene>
      )}

      <QuoteBand />
    </SiteShell>
  );
}
