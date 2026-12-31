import { ArrowRight } from "lucide-react";
import { AutomationRun } from "@/components/AutomationRun";
import { Faqs } from "@/components/Faqs";
import { PageHero } from "@/components/PageHero";
import { QuoteBand } from "@/components/QuoteBand";
import { ReserveButton } from "@/components/ReserveButton";
import { RunRail } from "@/components/RunRail";
import { SiteShell } from "@/components/SiteChrome";
import { Heading, Pic, Scene, Tag, Win } from "@/components/pop";
import { usePageSeo } from "@/hooks/usePageSeo";
import {
  ARTIFACTS_HEADING,
  BOOKING_CLOSED,
  BRING_SHORT,
  DO_NOT_BRING,
  LEAD,
  PREP,
  PRICE,
  RUN_HEADING,
  TOTAL_SEATS,
  WORKSHOP_DATE_LABEL,
  WORKSHOP_DAY_MONTH,
  WORKSHOP_TIME_LABEL,
  WORKSHOP_TITLE,
  WORKSHOP_WEEKDAY,
  artifacts,
  inr,
  workshopContent,
} from "@/config";

/** The five that decide whether to book. The rest live on /answers. */
const PRIMARY_FAQS = workshopContent.faqs.slice(0, 5);

/** "Build Your First AI Automation" / "Leads, Emails and a Bot" */
const [TITLE, SUBTITLE] = WORKSHOP_TITLE.split(": ");

const partPictures = [
  { src: "/pop/clipboard.webp", w: 326, h: 410 },
  { src: "/pop/laptop.webp", w: 551, h: 410 },
  { src: "/pop/letterbox.webp", w: 490, h: 778 },
  { src: "/pop/phone.webp", w: 418, h: 392 },
  { src: "/pop/robot.webp", w: 385, h: 473 },
];

export default function WorkshopPage() {
  usePageSeo("workshop");
  return (
    <SiteShell current="workshop">
      <PageHero
        bg="sc-sky"
        crumb={`${WORKSHOP_DAY_MONTH} workshop`}
        line={TITLE}
        tag={SUBTITLE}
        picture={
          <div className="relative mx-auto w-full max-w-[17rem] pr-6 md:mr-8">
            <AutomationRun />
            <Pic
              src="/pop/robot.webp"
              width={385}
              height={473}
              eager
              className="pop-up absolute -bottom-9 -right-10 h-32 w-auto sm:-right-28 sm:h-52"
            />
          </div>
        }
      >
        <p className="text-lg font-semibold leading-snug">
          {WORKSHOP_DATE_LABEL} · {WORKSHOP_TIME_LABEL}
          <br />
          Salt Lake, Kolkata · Led by {LEAD.name}
        </p>
        {BOOKING_CLOSED ? (
          <Tag tone="tag-ink" className="mt-5 text-2xl">
            Bookings closed
          </Tag>
        ) : (
          <ReserveButton className="mt-6" label={`Reserve · ${inr(PRICE)}`} />
        )}
      </PageHero>

      <Scene bg="sc-paper">
        <Heading line={ARTIFACTS_HEADING} />
        <ol
          data-reveal-children
          className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-5"
        >
          {artifacts.map((part, i) => {
            const pic = partPictures[i % partPictures.length];
            return (
              <li key={part.spec} className="last:odd:col-span-2 lg:last:odd:col-span-1">
                <Win title={part.spec} className="h-full">
                  <div className="grid justify-items-center gap-3 p-4 text-center">
                    <Pic
                      src={pic.src}
                      width={pic.w}
                      height={pic.h}
                      className="h-24 w-full object-contain sm:h-32"
                    />
                    <h3 className="text-xl leading-tight">{part.title}</h3>
                  </div>
                </Win>
              </li>
            );
          })}
        </ol>
      </Scene>

      <Scene bg="sc-green">
        <Heading light line={RUN_HEADING} />
        <RunRail className="mt-10" />
      </Scene>

      {!BOOKING_CLOSED && (
        <Scene bg="sc-cream">
          <div className="grid gap-10 md:grid-cols-2">
            {[
              { title: "Bring", items: BRING_SHORT, tone: "tag-green" },
              { title: "Leave at home", items: DO_NOT_BRING, tone: undefined },
            ].map((list) => (
              <div key={list.title}>
                <h2>
                  <Tag tone={list.tone} className="text-3xl sm:text-4xl">
                    {list.title}
                  </Tag>
                </h2>
                <ul className="mt-5 flex flex-wrap gap-3">
                  {list.items.map((item) => (
                    <li key={item} className="slab px-4 py-2 font-semibold">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {PREP.length > 0 && (
            <>
              <h2 className="pop mt-14 text-3xl sm:text-4xl">
                Before {WORKSHOP_WEEKDAY}
              </h2>
              <ol className="mt-5 grid gap-3 md:grid-cols-2">
                {PREP.map((step, i) => (
                  <li key={step} className="slab flex items-center gap-4 px-4 py-3 font-medium">
                    <span className="font-display font-extrabold text-3xl text-[#cf2230]">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </>
          )}
        </Scene>
      )}

      <Scene bg="sc-red" className="max-w-3xl">
        <Heading light line="Good questions" />
        <div className="mt-9">
          <Faqs items={PRIMARY_FAQS} />
        </div>
        <div className="mt-9 text-center">
          <a href="/answers" className="btn">
            All answers <ArrowRight className="size-5" />
          </a>
        </div>
      </Scene>

      {BOOKING_CLOSED ? (
        <QuoteBand />
      ) : (
        <Scene bg="sc-marigold" className="text-center">
          <Heading line={inr(PRICE)} tag={`${TOTAL_SEATS} seats`} />
          <ReserveButton className="btn-white mt-8" />
        </Scene>
      )}
    </SiteShell>
  );
}
