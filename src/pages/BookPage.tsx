import { useEffect } from "react";
import { Logo } from "@/components/Logo";
import { Registration } from "@/components/Registration";
import { usePageSeo } from "@/hooks/usePageSeo";
import {
  BOOKING_CLOSED,
  SUPPORT_EMAIL,
  PRICE,
  WORKSHOP_DATE_LABEL,
  WORKSHOP_TIME_LABEL,
  WORKSHOP_TITLE,
  TOTAL_SEATS,
  PHONE_TEL,
  PHONE_DISPLAY,
  BRING_SHORT,
  inr,
} from "@/config";
import { trackViewContent } from "@/analytics";
import { ArrowLeft } from "lucide-react";

export default function BookPage() {
  usePageSeo("book");
  useEffect(() => {
    if (BOOKING_CLOSED) return;
    trackViewContent("Workshop Booking Page", "Workshop Registration", PRICE);
  }, []);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <a href="/" aria-label="The AI Workshop home">
            <Logo iconClassName="h-8 w-auto" textClassName="text-lg" />
          </a>
          <a
            href="/workshop"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium"
          >
            <ArrowLeft className="size-4" /> Details
          </a>
        </div>
      </header>
      <main>
        <section className="border-b border-border py-10 sm:py-14">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <p className="text-sm font-semibold text-primary">
              {WORKSHOP_DATE_LABEL} · Offline in Salt Lake
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
              {BOOKING_CLOSED ? "Bookings closed" : "Reserve your seat"}
            </h1>
            <h2 className="mt-4 text-xl font-semibold text-balance">
              {WORKSHOP_TITLE}
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              {BOOKING_CLOSED
                ? "This session is no longer accepting bookings. The next date hasn’t been announced."
                : `${WORKSHOP_TIME_LABEL} · ${TOTAL_SEATS} seats · ${inr(PRICE)}`}
            </p>
          </div>
        </section>
        <section className="py-10 sm:py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            {BOOKING_CLOSED ? (
              <div className="mx-auto max-w-lg rounded-2xl border border-border p-6 text-center">
                <h2 className="font-semibold">Interested in the next workshop?</h2>
                <p className="mt-2 text-muted-foreground">
                  Email us to ask about the next date or an existing booking.
                </p>
                <a
                  className="mt-4 inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground"
                  href={`mailto:${SUPPORT_EMAIL}`}
                >
                  Email The AI Workshop
                </a>
              </div>
            ) : (
              <>
                <Registration />
                <div className="mt-8 rounded-2xl border border-border p-5">
                  <h2 className="font-semibold">Bring</h2>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {BRING_SHORT.map((item) => (
                      <li
                        key={item}
                        className="rounded-full border border-border px-3 py-1.5 text-sm"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Venue emailed on booking. Questions?{" "}
                    <a
                      className="font-semibold text-primary underline"
                      href={`tel:${PHONE_TEL}`}
                    >
                      {PHONE_DISPLAY}
                    </a>
                  </p>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-5 px-4 text-sm text-muted-foreground">
          <a href="/">Home</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="/refund">Refunds</a>
          <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>
        </div>
      </footer>
    </div>
  );
}
