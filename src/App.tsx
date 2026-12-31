import { Fragment, useEffect, type CSSProperties } from "react";
import { ArrowRight, Instagram, Youtube } from "lucide-react";
import { trackViewContent } from "@/analytics";
import { Cast } from "@/components/Cast";
import { Faqs } from "@/components/Faqs";
import { Heading, Pic, Print, Scene, Tag, Win } from "@/components/pop";
import { PastWorkshops } from "@/components/PastWorkshops";
import { QuoteForm } from "@/components/QuoteForm";
import { Reels } from "@/components/Reels";
import { SiteShell } from "@/components/SiteChrome";
import { BRAND, CORPORATE, junePhotos } from "@/config";
import { usePageSeo } from "@/hooks/usePageSeo";
import { cn } from "@/lib/utils";

const crew = [
  { src: "/pop/finance.webp", w: 423, h: 876, at: "left-[1%] lg:left-[7%] h-[88%]" },
  { src: "/pop/hr.webp", w: 280, h: 877, at: "left-[20%] lg:left-[22%] h-[94%]" },
  { src: "/pop/support.webp", w: 489, h: 868, at: "right-[19%] lg:right-[19%] h-[94%]" },
  { src: "/pop/sales.webp", w: 471, h: 869, at: "right-[1%] lg:right-[5%] h-[90%]" },
];

const teamLook = [
  { bg: "sc-sky", tone: "tag-blue", src: "/pop/sales.webp", w: 471, h: 869 },
  { bg: "sc-marigold", tone: "tag-ink", src: "/pop/hr.webp", w: 280, h: 877 },
  { bg: "sc-green", tone: "tag-green", src: "/pop/finance.webp", w: 423, h: 876 },
  { bg: "sc-red", tone: undefined, src: "/pop/support.webp", w: 489, h: 868 },
];

const kept = [
  { src: "/pop/clipboard.webp", w: 326, h: 410, tilt: "-rotate-3" },
  { src: "/pop/vhs.webp", w: 398, h: 386, tilt: "rotate-3" },
  { src: "/pop/police.webp", w: 346, h: 875, tilt: "" },
  { src: "/pop/phone.webp", w: 418, h: 392, tilt: "-rotate-2" },
];

function Fuss() {
  return (
    <section className="scene sc-split" aria-label="Before and after">
      <div className="mx-auto grid max-w-6xl md:grid-cols-2">
        <div className="relative flex flex-col items-center px-4 pb-16 pt-12 md:pb-14 md:pr-14">
          <Tag tilt={-3} tone="tag-ink" className="text-3xl sm:text-5xl">
            The fuss
          </Tag>
          <div className="relative mt-20 w-full max-w-[25rem]">
            <Pic
              src="/pop/fuss.webp"
              alt="A cartoon office worker tangled in cables at a messy desk"
              width={567}
              height={797}
              className="mx-auto h-auto w-[78%]"
            />
            <Win title="search" className="absolute -left-1 -top-14 -rotate-3 sm:-left-8">
              <p className="px-3 py-1.5 font-semibold">Will it take my job?</p>
            </Win>
            <Win title="browser" className="absolute -right-1 top-6 rotate-3 sm:-right-6">
              <p className="px-3 py-1.5 font-semibold">84 tabs open</p>
            </Win>
            <Win title="update" className="absolute -right-1 top-[48%] -rotate-2 sm:-right-10">
              <p className="px-3 py-1.5 font-semibold">3 new tools today</p>
            </Win>
            <Meter label="Anxiety" value="96%" fill="#ff6a5c" className="-left-1 bottom-0 sm:-left-8" />
          </div>
        </div>
        <div className="relative flex flex-col items-center px-4 pb-14 pt-20 md:pl-16 md:pt-12">
          <Tag tilt={3} tone="tag-green" className="text-3xl sm:text-5xl">
            Minus the fuss
          </Tag>
          <div className="relative mt-20 w-full max-w-[25rem]">
            <Pic
              src="/pop/calm.webp"
              alt="The same worker, feet up, with a glass of chai and one laptop"
              width={689}
              height={797}
              className="mx-auto h-auto w-[78%]"
            />
            <p className="bubble absolute -top-12 right-2 text-lg" style={{ "--tail": "18%" } as CSSProperties}>
              Oh. That’s it?
            </p>
            <Meter label="Curiosity" value="100%" fill="#3ddc84" className="-right-1 bottom-0 sm:-right-6" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Meter({
  label,
  value,
  fill,
  className,
}: {
  label: string;
  value: string;
  fill: string;
  className?: string;
}) {
  return (
    <div className={cn("absolute grid justify-items-center gap-2", className)}>
      <div className="meter" style={{ "--v": value, "--fill": fill } as CSSProperties} />
      <Tag tone="tag-white" tilt={0} className="text-base">
        {label}
      </Tag>
    </div>
  );
}

/** What is on the big screen: one team task, being answered. Sized in the
 *  picture's own width, so it stays inside the drawn screen at any size. */
function LiveDemo() {
  return (
    <div
      aria-hidden
      className="absolute left-[26%] top-[21.4%] flex h-[24%] w-[21%] flex-col justify-center gap-[1.1cqw] px-[1.6cqw]"
    >
      <span className="self-end rounded-[0.8cqw] bg-[#1c62d6] px-[1.1cqw] py-[0.45cqw] text-[1.45cqw] font-semibold leading-tight text-white">
        {CORPORATE.teams[0].ask}
      </span>
      <span className="grid w-[82%] gap-[0.55cqw] rounded-[0.8cqw] bg-[#ffe7a6] p-[1cqw]">
        <i className="h-[0.6cqw] w-full rounded-full bg-[#17150f]" />
        <i className="h-[0.6cqw] w-[88%] rounded-full bg-[#17150f]" />
        <i className="h-[0.6cqw] w-[60%] rounded-full bg-[#17150f]" />
      </span>
    </div>
  );
}

export default function App() {
  usePageSeo("home");
  useEffect(() => {
    trackViewContent("Corporate AI session", "Corporate training");
  }, []);

  return (
    <SiteShell current="home">
      {/* We drive to you. */}
      <section id="hero" className="scene sc-marigold border-b-0">
        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-9 text-center sm:px-6 sm:pt-12">
          <h1 className="pop text-[min(10.2vw,5.4rem)]">
            {CORPORATE.headline[0]}{" "}
            <br />
            <Tag tilt={-2} className="mt-1.5">
              {CORPORATE.headline[1]}
            </Tag>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-balance text-lg font-semibold leading-snug sm:max-w-none sm:text-2xl">
            {CORPORATE.sub}
          </p>
          <a href="#quote" className="btn btn-white mt-5 sm:text-2xl">
            Get a quote <ArrowRight className="size-6" />
          </a>
        </div>
        <div className="relative mx-auto mt-6 h-[17.5rem] max-w-6xl sm:h-[23rem] lg:h-[21.5rem]" aria-hidden>
          {crew.map((person, i) => (
            <div key={person.src} className={cn("absolute bottom-[8%]", person.at)}>
              <Pic
                src={person.src}
                width={person.w}
                height={person.h}
                eager
                className="pop-up h-full w-auto max-w-none"
                style={{ "--i": i } as CSSProperties}
              />
            </div>
          ))}
          <div className="absolute inset-x-0 bottom-0 flex justify-center">
            <Pic
              src="/pop/taxi.webp"
              width={814}
              height={554}
              eager
              className="drive-in h-auto w-[16.5rem] sm:w-[25rem] lg:w-[24rem]"
            />
          </div>
        </div>
        <div className="road absolute inset-x-0 bottom-0 -z-10 h-16 sm:h-20" aria-hidden />
      </section>
      <div className="checks" aria-hidden />

      <Fuss />

      {/* Four teams, one task each. */}
      <Scene bg="sc-cream">
        <Heading line="Bring us" tag="one team" tone="tag-blue" />
        <ul data-reveal-children className="mt-24 grid grid-cols-2 gap-x-3 gap-y-24 sm:gap-x-6 lg:grid-cols-4">
          {CORPORATE.teams.map((team, i) => {
            const look = teamLook[i];
            return (
              <li key={team.name} className="group relative">
                <p
                  className="bubble absolute -top-14 left-1/2 z-10 w-[92%] -translate-x-1/2 text-center text-[0.92rem] sm:text-lg"
                >
                  {team.ask}
                </p>
                <div className="slab overflow-hidden">
                  <div className={cn("relative isolate h-64 overflow-hidden sm:h-80", look.bg)}>
                    <Pic
                      src={look.src}
                      width={look.w}
                      height={look.h}
                      className="absolute left-1/2 top-6 h-[125%] w-auto max-w-none -translate-x-1/2 transition-transform duration-300 group-hover:-translate-y-2"
                    />
                  </div>
                </div>
                <h3 className="relative -mt-6 flex justify-center">
                  <Tag tone={look.tone} tilt={i % 2 ? 2 : -2} className="text-center text-[1.05rem] sm:text-2xl">
                    {team.name}
                  </Tag>
                </h3>
                <p className="mt-3 text-balance text-center text-sm font-medium leading-snug sm:text-base">
                  {team.covers.split(", ").map((task, n, all) => (
                    <Fragment key={task}>
                      <span className="whitespace-nowrap">
                        {task}
                        {n < all.length - 1 && ","}
                      </span>{" "}
                    </Fragment>
                  ))}
                </p>
              </li>
            );
          })}
        </ul>
      </Scene>

      {/* The session. */}
      <Scene bg="sc-paper">
        <Heading line="Half a day" tag="At your place" tone="tag-green" />
        <div className="mt-10 flex justify-center">
          <dl className="hud">
            {CORPORATE.facts.map((fact) => (
              <div key={fact.label} className="flex gap-2">
                <dt>{fact.label}</dt>
                <dd>
                  <b>{fact.value}</b>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <Win title="your_office.exe" className="mx-auto mt-9 max-w-4xl">
          <div className="relative [container-type:inline-size]">
            <Pic
              src="/pop/demo.webp"
              alt="Illustration: an office team watching a live AI demo on a big screen, with chai on the table"
              width={1280}
              height={720}
              className="h-auto w-full"
            />
            <LiveDemo />
          </div>
        </Win>
        <ol className="relative z-10 mx-auto -mt-5 grid max-w-5xl gap-3 sm:grid-cols-3">
          {CORPORATE.steps.map((step, i) => (
            <li key={step} className="slab flex items-center gap-3 px-4 py-3 text-lg font-semibold leading-tight">
              <span className="font-display font-extrabold text-4xl leading-none text-[#cf2230]">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </Scene>

      {/* What stays when we leave. */}
      <Scene bg="sc-mat">
        <Heading light line="We leave." tag="This stays" tone="tag-gold" />
        <ul data-reveal-children className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {CORPORATE.takeaways.map((item, i) => (
            <li key={item} className="flex flex-col items-center justify-end gap-4 text-center">
              <Pic
                src={kept[i].src}
                width={kept[i].w}
                height={kept[i].h}
                className={cn("h-40 w-auto object-contain sm:h-60", kept[i].tilt)}
              />
              <p className="flex min-h-[3.6em] items-start justify-center text-balance font-display text-xl font-extrabold leading-tight text-white sm:text-2xl">
                {item}
              </p>
            </li>
          ))}
        </ul>
      </Scene>

      <Scene bg="sc-gingham">
        <h2 className="pop text-center text-[2.1rem] sm:text-6xl">
          <span className="whitespace-nowrap">1 AI engineer.</span>{" "}
          <span className="whitespace-nowrap">1 growth lead.</span>{" "}
          <span className="whitespace-nowrap">1 caterer.</span>
          <br />
          <Tag className="mt-2">Zero jargon</Tag>
        </h2>
        <Cast className="mt-12" />
      </Scene>

      <Scene bg="sc-sky">
        <Heading line="Every Friday" tag="Subham asks, Yogesh answers" tone="tag-ink" />
        <div className="mt-8">
          <Reels />
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3 sm:gap-4">
          <a href={BRAND.instagram} target="_blank" rel="noopener noreferrer" className="btn px-5">
            <Instagram className="size-6" /> Instagram
          </a>
          <a href={BRAND.youtube} target="_blank" rel="noopener noreferrer" className="btn btn-white px-5">
            <Youtube className="size-6" /> YouTube
          </a>
        </div>
      </Scene>

      {/* Real photographs only in this one. */}
      <Scene bg="sc-stripes">
        <Heading light line="Our workshops" tag="So far" tone="tag-ink" />
        <PastWorkshops className="mt-12" />
        <div className="mt-14 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          <Print {...junePhotos[0]} tilt={-1.5} className="col-span-2 aspect-[4/3]" />
          <Print {...junePhotos[1]} tilt={2} className="aspect-[3/4] lg:aspect-auto" />
          <Print {...junePhotos[2]} tilt={-2} className="aspect-[3/4] lg:aspect-auto" />
        </div>
        <div className="mt-10 text-center">
          <a href="/room" className="btn">
            June 2026, in photos <ArrowRight className="size-5" />
          </a>
        </div>
      </Scene>

      <section id="quote" className="scene sc-sky border-b-0">
        <div
          className="absolute inset-x-0 bottom-0 -z-10 h-80 bg-[url(/pop/city.webp)] bg-cover bg-bottom [mask-image:linear-gradient(transparent,#000_45%)] sm:h-[36rem]"
          aria-hidden
        />
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-14 sm:px-6 sm:pb-32 sm:pt-20">
          <Heading line="Your office?" tag="Get a quote" />
          <div className="mt-9 grid items-end gap-6 md:grid-cols-[1.7fr_1fr]">
            <QuoteForm />
            <Pic
              src="/pop/letterbox.webp"
              width={490}
              height={778}
              className="mx-auto h-auto w-52 md:w-full md:max-w-sm"
            />
          </div>
        </div>
      </section>

      <Scene bg="sc-marigold" className="max-w-3xl">
        <Heading line="Quick answers" />
        <div className="mt-9">
          <Faqs items={CORPORATE.faqs} />
        </div>
      </Scene>
    </SiteShell>
  );
}
