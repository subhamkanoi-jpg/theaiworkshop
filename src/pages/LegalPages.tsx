import { useEffect, type ReactNode } from "react";
import { PageHero } from "@/components/PageHero";
import { SiteShell } from "@/components/SiteChrome";
import { Pic, Scene } from "@/components/pop";
import {
  BRAND,
  PHONE_DISPLAY,
  PRICE,
  SUPPORT_EMAIL,
  WORKSHOP_ARTIFACT,
  WORKSHOP_DATE_LABEL,
  WORKSHOP_DURATION_LABEL,
  inr,
} from "@/config";

function LegalLayout({
  title,
  updated,
  picture,
  children,
}: {
  title: string;
  updated: string;
  picture: ReactNode;
  children: ReactNode;
}) {
  useEffect(() => {
    document.title = `${title} | ${BRAND.name}`;
  }, [title]);

  return (
    <SiteShell sticky={false}>
      <PageHero bg="sc-marigold" crumb={title} line={title} picture={picture}>
        <p className="font-semibold">Last updated {updated}</p>
      </PageHero>
      <Scene bg="sc-paper" className="max-w-4xl">
        <div className="slab space-y-7 p-5 leading-relaxed sm:p-10">
          {children}
        </div>
      </Scene>
    </SiteShell>
  );
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="mb-2 text-2xl">{title}</h2>
    {children}
  </section>
);

const prop = "mx-auto h-44 w-auto sm:h-64";

export function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy policy"
      updated="31 December 2026"
      picture={<Pic src="/pop/clipboard.webp" width={326} height={410} eager className={prop} />}
    >
      <p>
        This policy describes how {BRAND.name} (&quot;we&quot;) handles personal information when you
        use theaiworkshop.in, ask for a quote or book a seat.
      </p>
      <Section title="What we collect">
        <p>
          When you reserve a seat we collect your name, email address and phone number. If you pay
          online, Razorpay also processes your payment details, we never see or store card or UPI
          credentials.
        </p>
        <p className="mt-3">
          When you ask for a quote we collect your name, phone number, company and team size.
        </p>
      </Section>
      <Section title="How we use it">
        <ul className="list-disc pl-5 space-y-1">
          <li>Call you back with the quote you asked for</li>
          <li>Confirm your booking and send workshop details</li>
          <li>Share the venue and reminders on email and WhatsApp</li>
          <li>Account for seats and payments</li>
          <li>Answer support questions</li>
        </ul>
      </Section>
      <Section title="Who we share it with">
        <p>
          Razorpay processes online payments. Quote requests and booking
          confirmations are sent through Gmail. After
          you book we invite you to a WhatsApp group for this workshop. We do not sell your data.
        </p>
      </Section>
      <Section title="Analytics">
        <p>
          If advertising pixels (Meta, Google) are enabled, they may collect device and usage data
          to measure ads. They are off unless those IDs are configured.
        </p>
      </Section>
      <Section title="How long we keep it">
        <p>
          Registration records and quote requests are kept for reasonable follow-up (typically up to
          24 months), then deleted or anonymised unless the law requires otherwise.
        </p>
      </Section>
      <Section title="Your rights">
        <p>
          Email {SUPPORT_EMAIL} to access, correct or delete your information. We are based in
          Kolkata, India.
        </p>
      </Section>
    </LegalLayout>
  );
}

export function TermsPage() {
  return (
    <LegalLayout
      title="Terms of use"
      updated="19 October 2026"
      picture={<Pic src="/pop/police.webp" width={346} height={875} eager className={prop} />}
    >
      <p>
        By reserving a seat you agree to these terms. The workshop is an in-person, beginner-friendly
        session in Salt Lake, Kolkata.
      </p>
      <Section title="The workshop">
        <p>
          You get a live, hands-on session in Salt Lake, Kolkata ({WORKSHOP_DURATION_LABEL},{" "}
          {WORKSHOP_DATE_LABEL}) and access to the workshop WhatsApp group. What you build in it:{" "}
          {WORKSHOP_ARTIFACT}. Sessions use third-party tools on their free tiers where possible;
          any paid plan or credits you choose are billed by that provider, not by us. The ticket
          price of {inr(PRICE)} covers the hall, the table captains and running costs.
        </p>
      </Section>
      <Section title="Your responsibilities">
        <ul className="list-disc pl-5 space-y-1">
          <li>
            Show up on time with a laptop, its charger and your phone, plus anything the workshop
            page asks you to bring
          </li>
          <li>Behave respectfully toward hosts and other participants</li>
          <li>Do not record or republish the session without our written permission</li>
        </ul>
      </Section>
      <Section title="Photos">
        <p>
          We may photograph the room for community recaps. Tell a host at the start if you do not
          want to appear in photos.
        </p>
      </Section>
      <Section title="Not professional advice">
        <p>
          This is a hands-on skills workshop, not legal, financial or career advice, and not an
          accredited course.
        </p>
      </Section>
      <Section title="Contact">
        <p>
          {SUPPORT_EMAIL} · {PHONE_DISPLAY}
        </p>
      </Section>
    </LegalLayout>
  );
}

export function RefundPage() {
  return (
    <LegalLayout
      title="Refund policy"
      updated="16 August 2026"
      picture={<Pic src="/pop/letterbox.webp" width={490} height={778} eager className={prop} />}
    >
      <Section title="Online payments">
        <p>
          Full refund of {inr(PRICE)} if you email {SUPPORT_EMAIL} at least 48 hours before the
          workshop start time. After that, tickets can be transferred to another person but are not
          refunded. No-shows are not refunded.
        </p>
      </Section>
      <Section title="Pay at the venue">
        <p>
          Venue holds are free until you pay cash on the day. We release an unclaimed hold 15 minutes
          after the session starts.
        </p>
      </Section>
      <Section title="If we cancel">
        <p>
          If we cancel or reschedule and you cannot attend the new date, we refund online payments
          in full and release venue holds.
        </p>
      </Section>
      <Section title="How to request a refund">
        <p>
          Email {SUPPORT_EMAIL} with the name and email you booked with (and the Razorpay payment ID
          if you have it). Refunds go back to the original payment method and usually take 5–7
          business days after we approve them.
        </p>
      </Section>
    </LegalLayout>
  );
}
