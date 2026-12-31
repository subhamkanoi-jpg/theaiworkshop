import { useState, type CSSProperties } from "react";
import { Copy, MessageCircle } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { SiteShell } from "@/components/SiteChrome";
import { Pic } from "@/components/pop";
import {
  BOOKING_CLOSED,
  BRAND,
  CORPORATE,
  PRICE,
  SHARE,
  TOTAL_SEATS,
  WORKSHOP_DATE_LABEL,
  WORKSHOP_TIME_LABEL,
  WORKSHOP_TITLE,
  inr,
} from "@/config";
import { usePageSeo } from "@/hooks/usePageSeo";

const SHARE_TEXT = BOOKING_CLOSED
  ? `${CORPORATE.headline.join(" ")}.

${CORPORATE.sub} Live demos on real work, no laptops needed.

${BRAND.name}
https://theaiworkshop.in/`
  : `${SHARE.hook}

Join ${BRAND.name} in Salt Lake, Kolkata: ${WORKSHOP_TITLE}.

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
      setStatus("Copied.");
    } catch {
      setStatus("Could not copy. Select the message instead.");
    }
  }

  return (
    <SiteShell sticky={false}>
      <PageHero
        bg="sc-green"
        crumb="Share"
        line={BOOKING_CLOSED ? "Know a team" : "Bring"}
        tag={BOOKING_CLOSED ? "stuck on AI?" : "a friend"}
        picture={
          <div className="relative mx-auto w-full max-w-md pb-32 sm:pb-40">
            <p
              className="bubble whitespace-pre-line text-left text-base font-medium leading-relaxed"
              style={{ "--tail": "70%" } as CSSProperties}
            >
              {SHARE_TEXT}
            </p>
            <Pic
              src="/pop/phone.webp"
              width={418}
              height={392}
              eager
              className="absolute bottom-0 right-4 h-32 w-auto sm:h-40"
            />
          </div>
        }
      >
        <div className="flex flex-wrap gap-4">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(SHARE_TEXT)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
          >
            <MessageCircle className="size-5" /> Send on WhatsApp
          </a>
          <button type="button" onClick={copy} className="btn btn-white">
            <Copy className="size-5" /> Copy
          </button>
        </div>
        <p role="status" className="mt-4 min-h-6 font-semibold">
          {status}
        </p>
      </PageHero>
    </SiteShell>
  );
}
