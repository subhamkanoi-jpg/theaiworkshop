import { useState, type FormEvent } from "react";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { trackContact, trackLead } from "@/analytics";
import { HOST_WHATSAPP_URL } from "@/config";

const FAILED = "That did not go through. Please try again.";
const WEEKEND = "Please pick a Saturday or Sunday.";

/** Parsed in local time: `new Date("YYYY-MM-DD")` is UTC and can shift a day. */
function isWeekend(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return false;
  const day = new Date(y, m - 1, d).getDay();
  return day === 0 || day === 6;
}

/** Offer to captain or host. Emails us through /api/become-host. */
export function BecomeHost() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (!isWeekend(String(data.workshop_date))) {
      setError(WEEKEND);
      return;
    }
    setState("sending");
    setError("");
    const res = await fetch("/api/become-host", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).catch(() => null);
    if (res?.ok) {
      trackLead();
      setState("sent");
      return;
    }
    const body = await res?.json().catch(() => null);
    setState("idle");
    setError(typeof body?.detail === "string" ? body.detail : FAILED);
  }

  return (
    <div className="grid items-center gap-10 md:grid-cols-[1fr_1.3fr]">
      <ul className="grid gap-4">
        {[
          "You bring something you have built",
          "We bring the room and the people",
          "You pick the weekend",
        ].map((item) => (
          <li key={item} className="slab flex items-center gap-4 px-5 py-4 text-lg font-semibold leading-tight">
            <Check className="size-7 flex-none text-[#137a45]" strokeWidth={4} />
            {item}
          </li>
        ))}
      </ul>

      {state === "sent" ? (
        <div role="status" className="slab p-8 text-center">
          <h2 className="text-4xl">Got it!</h2>
          <p className="mt-3 text-lg font-medium">
            We will call you. Meanwhile, meet the other hosts.
          </p>
          <a
            href={HOST_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackContact("whatsapp")}
            className="btn mt-6"
          >
            <MessageCircle className="size-5" /> Join the WhatsApp group
          </a>
        </div>
      ) : (
        <form onSubmit={submit} className="slab grid gap-4 p-5 sm:grid-cols-2 sm:p-8">
          <label className="grid gap-1.5 font-semibold">
            Your name
            <input className="field" name="name" autoComplete="name" maxLength={80} required />
          </label>
          <label className="grid gap-1.5 font-semibold">
            Phone
            <input className="field" name="phone" type="tel" autoComplete="tel" maxLength={24} required />
          </label>
          <label className="grid gap-1.5 font-semibold sm:col-span-2">
            What have you built with AI?
            <textarea className="field" name="use_case" rows={3} maxLength={2000} required />
          </label>
          <label className="grid gap-1.5 font-semibold sm:col-span-2">
            A Saturday or Sunday that suits you
            <input className="field" name="workshop_date" type="date" required />
          </label>
          {error && (
            <p role="alert" className="rounded-lg bg-[#fde6e4] px-3 py-2 font-medium sm:col-span-2">
              {error}
            </p>
          )}
          <button type="submit" className="btn mb-1.5 w-full sm:col-span-2" disabled={state === "sending"}>
            {state === "sending" ? "Sending…" : "Send"}
            {state !== "sending" && <ArrowRight className="size-5" />}
          </button>
        </form>
      )}
    </div>
  );
}
