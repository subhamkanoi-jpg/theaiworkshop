import { useState } from "react";
import { SiteShell } from "@/components/SiteChrome";
import { usePageSeo } from "@/hooks/usePageSeo";
import {
  BOOKING_CLOSED,
  WORKSHOP_DATE_LABEL,
  WORKSHOP_TIME_LABEL,
  WORKSHOP_TITLE,
  PRICE,
  TOTAL_SEATS,
  SHARE,
  inr,
} from "@/config";
import { Copy, Share2 } from "lucide-react";

const SHARE_TEXT = BOOKING_CLOSED
  ? `Past session: ${WORKSHOP_TITLE}, ${WORKSHOP_DATE_LABEL}, Salt Lake, Kolkata.\n\nhttps://theaiworkshop.in/workshop`
  : `${SHARE.hook}

Join The AI Workshop in Salt Lake, Kolkata: ${WORKSHOP_TITLE}.

${SHARE.body}

${WORKSHOP_DATE_LABEL}
${WORKSHOP_TIME_LABEL} · ${inr(PRICE)} · Offline
Laptop required. ${TOTAL_SEATS} seats, tables of eight.

https://theaiworkshop.in/workshop`;

export default function SharePage() {
  usePageSeo("share");
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(SHARE_TEXT);
      setStatus(BOOKING_CLOSED ? "Details copied." : "Invitation copied.");
    } catch {
      setStatus(
        "Copy unavailable. Select and copy the text below, or use Share on WhatsApp.",
      );
    }
  }
  return (
    <SiteShell sticky={false}>
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <p className="text-sm font-semibold text-primary">
            {BOOKING_CLOSED ? "Past workshop" : "Bring someone who would use this"}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight">
            {BOOKING_CLOSED ? "Share the workshop outline" : <>A useful Sunday,<br />better with a friend.</>}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            {BOOKING_CLOSED ? "Bookings are closed for the October session. You can still share what it covered." : SHARE.pitch}
          </p>
          <div className="mt-7 overflow-hidden rounded-2xl border border-border bg-card text-card-foreground">
            <img
              src="/meetup1/group-selfie.jpg"
              width={900}
              height={600}
              alt="Participants and hosts at the first AI Workshop in June 2026"
              className="aspect-video w-full object-cover"
            />
            <div className="p-6">
              <h2 className="text-xl font-semibold">{WORKSHOP_TITLE}</h2>
              <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                {WORKSHOP_DATE_LABEL}
                <br />
                {WORKSHOP_TIME_LABEL} · Salt Lake{!BOOKING_CLOSED && ` · ${inr(PRICE)}`}
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(SHARE_TEXT)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-base font-semibold text-primary-foreground"
            >
              <Share2 className="size-4" />
              Share on WhatsApp
            </a>
            <button
              onClick={copy}
              type="button"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border px-6 text-base font-semibold"
            >
              <Copy className="size-4" />
              {BOOKING_CLOSED ? "Copy details" : "Copy invitation"}
            </button>
          </div>
          <p role="status" className="mt-3 text-sm text-muted-foreground">
            {status}
          </p>
          <details className="mt-5 border-t border-border pt-5">
            <summary className="cursor-pointer font-semibold">
              {BOOKING_CLOSED ? "Read the details" : "Read the invitation"}
            </summary>
            <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-muted-foreground">
              {SHARE_TEXT}
            </p>
          </details>
          <a
            href="/book"
            className="mt-7 inline-flex min-h-11 items-center font-semibold text-primary"
          >
            {BOOKING_CLOSED ? "Ask about the next workshop →" : "Reserve your own seat →"}
          </a>
        </div>
      </section>
    </SiteShell>
  );
}
