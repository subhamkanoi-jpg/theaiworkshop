import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ReserveButton } from "@/components/ReserveButton";
import { SiteShell } from "@/components/SiteChrome";
import { usePageSeo } from "@/hooks/usePageSeo";
import {
  BOOKING_CLOSED,
  WORKSHOP_DATE_LABEL,
  WORKSHOP_DAY_MONTH,
  WORKSHOP_TIME_LABEL,
  WORKSHOP_TITLE,
  PRICE,
  TOTAL_SEATS,
  HERO,
  inr,
} from "@/config";
import { LOCAL } from "@/seo/local";

export default function KolkataPage() {
  usePageSeo("kolkata");
  return (
    <SiteShell>
      <section className="border-b border-border py-12 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "Learn AI in Kolkata" }]} />
          <p className="text-sm font-semibold text-primary">
            Salt Lake · Kolkata · In person
          </p>
          <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            Learn AI in Kolkata.
            <br />
            Use it in your real work.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Offline. One useful project at a time. No coding background.
          </p>
          <p lang="bn" className="mt-4 text-lg leading-relaxed">
            কলকাতায় AI শিখুন। সল্ট লেকে, নিজের হাতে। টেক ডিগ্রি লাগবে না।
          </p>
          <div className="mt-7">
            <ReserveButton />
          </div>
        </div>
      </section>
      <section className="border-b border-border py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="font-serif text-3xl font-semibold">
            {BOOKING_CLOSED ? "Past workshop" : "Next"}: {WORKSHOP_TITLE}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            {HERO.sub}
          </p>
          <p className="mt-4 text-base leading-relaxed">
            {WORKSHOP_DATE_LABEL} · {WORKSHOP_TIME_LABEL}
            <br />
            {BOOKING_CLOSED ? "Bookings closed" : `${inr(PRICE)} · ${TOTAL_SEATS} seats · Laptop required`}
          </p>
          <a
            className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary"
            href="/workshop"
          >
            Read the full session plan →
          </a>
        </div>
      </section>
      <section className="border-b border-border bg-muted/30 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="font-serif text-3xl font-semibold">
            Where in Kolkata?
          </h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {[
              "Metro Green Line · Salt Lake / City Centre",
              "5 min by cab from Ultadanga",
              ...(!BOOKING_CLOSED ? ["Exact unit emailed on booking"] : []),
            ].map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium"
              >
                {chip}
              </li>
            ))}
          </ul>
          <address className="mt-6 not-italic text-base leading-relaxed">
            <span className="font-semibold">{LOCAL.venueName}</span>
            <br />
            {LOCAL.areaLine}
            <br />
            <a
              href={`tel:${LOCAL.phoneTel}`}
              className="text-primary underline"
            >
              {LOCAL.phoneDisplay}
            </a>
            <br />
            <a
              href={`mailto:${LOCAL.email}`}
              className="text-primary underline"
            >
              {LOCAL.email}
            </a>
          </address>
          <a
            href={LOCAL.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-primary"
          >
            Open Salt Lake Sector 1 on Google Maps →
          </a>
        </div>
      </section>
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="font-serif text-3xl font-semibold">
            Built around real projects since June 2026
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            June 2026: websites. September: AI video ads. {WORKSHOP_DAY_MONTH}:
            your first AI automation.
          </p>
          <a
            href="/room"
            className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary"
          >
            See the first workshop →
          </a>
          <div className="mt-7">
            <ReserveButton />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
