import { useEffect } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { trackContact, trackViewContent } from "@/analytics";
import { PageHero } from "@/components/PageHero";
import { Registration } from "@/components/Registration";
import { SiteShell } from "@/components/SiteChrome";
import { Pic, Scene, Tag } from "@/components/pop";
import { usePageSeo } from "@/hooks/usePageSeo";
import {
  BOOKING_CLOSED,
  BRING_SHORT,
  PRICE,
  SUPPORT_EMAIL,
  TOTAL_SEATS,
  WORKSHOP_DATE_LABEL,
  WORKSHOP_TIME_LABEL,
  WORKSHOP_TITLE,
  inr,
} from "@/config";

export default function BookPage() {
  usePageSeo("book");
  useEffect(() => {
    if (BOOKING_CLOSED) return;
    trackViewContent("Workshop Booking Page", "Workshop Registration", PRICE);
  }, []);

  if (BOOKING_CLOSED)
    return (
      <SiteShell sticky={false}>
        <PageHero
          bg="sc-sky"
          crumb="Book"
          line="Bookings"
          tag="Closed"
          picture={
            <Pic
              src="/pop/letterbox.webp"
              width={490}
              height={778}
              eager
              className="mx-auto h-auto w-56 sm:w-80"
            />
          }
        >
          <p className="text-lg font-semibold sm:text-xl">
            The next public workshop has no date yet.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <a
              className="btn btn-white"
              href={`mailto:${SUPPORT_EMAIL}`}
              onClick={() => trackContact("email")}
            >
              <Mail className="size-5" /> Ask by email
            </a>
            <a className="btn" href="/#quote">
              It’s for my team <ArrowRight className="size-5" />
            </a>
          </div>
        </PageHero>
      </SiteShell>
    );

  return (
    <SiteShell sticky={false}>
      <PageHero bg="sc-marigold" crumb="Book" line="Reserve" tag="your seat">
        <h2 className="text-2xl sm:text-3xl">{WORKSHOP_TITLE}</h2>
        <p className="mt-3 text-lg font-semibold">
          {WORKSHOP_DATE_LABEL} · {WORKSHOP_TIME_LABEL}
          <br />
          {TOTAL_SEATS} seats · {inr(PRICE)}
        </p>
      </PageHero>
      <Scene bg="sc-cream">
        <Registration />
        <div className="mt-10">
          <h2>
            <Tag tone="tag-green" className="text-2xl">
              Bring
            </Tag>
          </h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {BRING_SHORT.map((item) => (
              <li key={item} className="slab px-4 py-2 font-semibold">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Scene>
    </SiteShell>
  );
}
