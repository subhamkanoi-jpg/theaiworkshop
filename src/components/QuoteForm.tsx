import { useState, type FormEvent } from "react";
import { trackContact, trackLead } from "@/analytics";
import { CORPORATE, PHONE_DISPLAY, PHONE_TEL } from "@/config";

type State = "idle" | "sending" | "sent";

const FAILED = "That did not go through. Please call us instead.";

/** The one thing a company does on this site. Emails us through /api/quote. */
export function QuoteForm() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setState("sending");
    setError("");
    const res = await fetch("/api/quote", {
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

  if (state === "sent")
    return (
      <div className="airmail">
        <div
          role="status"
          className="grid min-h-80 place-content-center gap-2 rounded-xl bg-white p-8 text-center"
        >
          <p className="font-display text-5xl font-extrabold">Posted!</p>
          <p className="text-lg font-medium">We will call you back.</p>
        </div>
      </div>
    );

  return (
    <div className="airmail">
      <form
        onSubmit={submit}
        className="grid gap-4 rounded-xl bg-white p-4 text-left sm:grid-cols-2 sm:p-6"
      >
        <label className="grid gap-1.5 font-semibold">
          Your name
          <input
            className="field"
            name="name"
            autoComplete="name"
            minLength={2}
            maxLength={80}
            required
          />
        </label>
        <label className="grid gap-1.5 font-semibold">
          Phone
          <input
            className="field"
            name="phone"
            type="tel"
            autoComplete="tel"
            minLength={8}
            maxLength={24}
            required
          />
        </label>
        <label className="grid gap-1.5 font-semibold sm:col-span-2">
          Company
          <input
            className="field"
            name="company"
            autoComplete="organization"
            minLength={2}
            maxLength={120}
            required
          />
        </label>
        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 font-semibold">Team size</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CORPORATE.teamSizes.map((size) => (
              <label key={size} className="pick">
                <input
                  className="sr-only"
                  type="radio"
                  name="team_size"
                  value={size}
                  required
                />
                {size}
              </label>
            ))}
          </div>
        </fieldset>
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-[#fde6e4] px-3 py-2 font-medium sm:col-span-2"
          >
            {error}
          </p>
        )}
        <button
          type="submit"
          className="btn mb-1.5 w-full sm:col-span-2"
          disabled={state === "sending"}
        >
          {state === "sending" ? "Sending…" : "Get a quote"}
        </button>
        <p className="text-center text-sm font-medium sm:col-span-2">
          Or call{" "}
          <a
            className="font-semibold underline underline-offset-4"
            href={`tel:${PHONE_TEL}`}
            onClick={() => trackContact("phone")}
          >
            {PHONE_DISPLAY}
          </a>
        </p>
      </form>
    </div>
  );
}
