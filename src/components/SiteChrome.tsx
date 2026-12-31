import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Instagram, Mail, Menu, Phone, X, Youtube } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useSiteMotion } from "@/hooks/useSiteMotion";
import { trackContact } from "@/analytics";
import {
  BOOKING_CLOSED,
  BRAND,
  PHONE_DISPLAY,
  PHONE_TEL,
  SUPPORT_EMAIL,
  WORKSHOP_DATE_SHORT,
  WORKSHOP_MONTH,
} from "@/config";
import { LOCAL } from "@/seo/local";
import { cn } from "@/lib/utils";

export type NavId =
  | "home"
  | "path"
  | "workshop"
  | "room"
  | "host"
  | "about"
  | "answers"
  | "kolkata";

const links: { id: NavId; href: string; label: string }[] = [
  { id: "about", href: "/about", label: "About" },
  { id: "room", href: "/room", label: "The room" },
  { id: "path", href: "/path", label: "Workshops" },
  { id: "answers", href: "/answers", label: "Answers" },
];

export function SiteHeader({ current }: { current?: NavId }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = () => setOpen(false);
    document.addEventListener("site:navigate", close);
    return () => document.removeEventListener("site:navigate", close);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.body.classList.add("menu-open");
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("menu-open");
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 bg-[#17150f] pt-[env(safe-area-inset-top)] text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="/" aria-label={`${BRAND.name}, home`}>
          <Logo className="text-[1.05rem] sm:text-xl sm:leading-none" />
        </a>
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <a
              key={link.id}
              href={link.href}
              aria-current={current === link.id ? "page" : undefined}
              className={cn(
                "font-display text-lg font-bold underline-offset-8 hover:underline",
                current === link.id && "text-[#ffc437]",
              )}
            >
              {link.label}
            </a>
          ))}
          <a href="/#quote" className="btn btn-sm">
            Get a quote
          </a>
        </nav>
        <button
          type="button"
          className="-mr-2 grid size-11 place-items-center md:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="size-7" /> : <Menu className="size-7" />}
        </button>
      </div>
      {!BOOKING_CLOSED && (
        <a
          href="/book"
          className="block bg-[#ffc437] px-4 py-2 text-center text-sm font-semibold text-[#17150f]"
        >
          Public workshop, {WORKSHOP_DATE_SHORT}. Book a seat →
        </a>
      )}
      {open && (
        <div className="md:hidden">
          <button
            type="button"
            className="menu-backdrop fixed inset-0 -z-10 bg-black/50"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <nav aria-label="Menu" className="menu-sheet grid bg-[#17150f] px-4 pb-7">
            {[...links, { id: "home", href: "/#quote", label: "Get a quote" }].map(
              (link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-14 items-center justify-between border-t border-white/20 font-display text-2xl font-extrabold"
                >
                  {link.label} <ArrowRight className="size-5 text-[#ffc437]" />
                </a>
              ),
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

const more = [
  { href: "/workshop", label: `${WORKSHOP_MONTH} workshop` },
  { href: "/kolkata", label: "Learn AI in Kolkata" },
  { href: "/host", label: "Host a table" },
  { href: "/share", label: "Share" },
  { href: "/book", label: "Book" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/refund", label: "Refunds" },
];

export function SiteFooter({ bar = true }: { bar?: boolean }) {
  return (
    <footer className="bg-[#17150f] text-white">
      <div className="checks" aria-hidden />
      <div
        className={cn(
          "mx-auto grid max-w-6xl gap-10 px-4 pt-12 sm:px-6 md:grid-cols-[auto_1fr] md:gap-16 md:pb-14",
          bar ? "pb-32" : "pb-12",
        )}
      >
        <div>
          <div className="bulbs">
            <Logo className="text-3xl leading-none sm:text-4xl sm:leading-none" />
          </div>
          <p className="mt-6 font-display text-xl font-extrabold">{BRAND.line}</p>
          <address className="mt-2 text-[0.95rem] not-italic text-white/80">
            {LOCAL.areaLine}
          </address>
        </div>
        <div className="grid content-between gap-8">
          <div className="flex flex-wrap gap-3">
            <a href={BRAND.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
              <Instagram className="size-5" /> Instagram
            </a>
            <a href={BRAND.youtube} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-white">
              <Youtube className="size-5" /> YouTube
            </a>
          </div>
          <div className="grid gap-1 font-medium">
            <a
              href={`tel:${PHONE_TEL}`}
              onClick={() => trackContact("phone")}
              className="inline-flex min-h-11 items-center gap-3 hover:underline"
            >
              <Phone className="size-5 text-[#ffc437]" /> {PHONE_DISPLAY}
            </a>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              onClick={() => trackContact("email")}
              className="inline-flex min-h-11 items-center gap-3 hover:underline"
            >
              <Mail className="size-5 text-[#ffc437]" /> {SUPPORT_EMAIL}
            </a>
          </div>
          <nav aria-label="More pages" className="flex flex-wrap gap-x-5 text-sm text-white/80">
            {more.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-10 items-center hover:text-white hover:underline"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <p className="text-sm text-white/70">
            &copy; {new Date().getFullYear()} {BRAND.name}
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Phones only: the enquiry stays one thumb away once the hero has gone, and
 *  steps aside when the form itself is on screen. */
function QuoteBar() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const update = () => {
      const form = document.getElementById("quote")?.getBoundingClientRect();
      const formVisible = form && form.top < window.innerHeight && form.bottom > 0;
      setShow(window.scrollY > 520 && !formVisible);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div
      aria-hidden={!show}
      className={cn(
        "safe-bottom fixed inset-x-0 bottom-0 z-40 px-4 transition-transform duration-300 md:hidden",
        show ? "translate-y-0" : "invisible translate-y-full",
      )}
    >
      <a href="/#quote" className="btn w-full" tabIndex={show ? undefined : -1}>
        Get a quote <ArrowRight className="size-5" />
      </a>
    </div>
  );
}

export function SiteShell({
  children,
  current,
  sticky = true,
}: {
  children: ReactNode;
  current?: NavId;
  sticky?: boolean;
}) {
  useSiteMotion();
  return (
    <div className="min-h-screen">
      <SiteHeader current={current} />
      <main>{children}</main>
      <SiteFooter bar={sticky} />
      {sticky && <QuoteBar />}
    </div>
  );
}
