import { Mail, MapPin, Phone } from "lucide-react";
import { Cast } from "@/components/Cast";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { QuoteBand } from "@/components/QuoteBand";
import { Reels } from "@/components/Reels";
import { SiteShell } from "@/components/SiteChrome";
import { Heading, Print, Scene } from "@/components/pop";
import { BRAND, LEAD, hosts, junePhotos, workshopContent } from "@/config";
import { usePageSeo } from "@/hooks/usePageSeo";
import { LOCAL } from "@/seo/local";

const contacts = [
  { icon: Phone, text: LOCAL.phoneDisplay, href: `tel:${LOCAL.phoneTel}` },
  { icon: Mail, text: LOCAL.email, href: `mailto:${LOCAL.email}` },
  { icon: MapPin, text: LOCAL.areaLine, href: LOCAL.mapsUrl },
];

export default function AboutPage() {
  usePageSeo("about");
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": "https://theaiworkshop.in/about#webpage",
        url: "https://theaiworkshop.in/about",
        name: `About ${BRAND.name}`,
        description: `${BRAND.name} runs half-day AI sessions for company teams in Kolkata.`,
        dateModified: workshopContent.seo.updated,
        inLanguage: "en-IN",
        isPartOf: { "@id": "https://theaiworkshop.in/#website" },
        about: { "@id": "https://theaiworkshop.in/#organization" },
      },
      ...hosts.map((h) => ({
        "@type": "Person",
        name: h.name,
        jobTitle: h.role,
        ...(h.name === LEAD.name ? { description: LEAD.bio } : {}),
        affiliation: { "@id": "https://theaiworkshop.in/#organization" },
        image: `https://theaiworkshop.in${h.src}`,
      })),
    ],
  };

  return (
    <SiteShell current="about">
      <JsonLd data={schema} />
      <PageHero
        bg="sc-red"
        crumb="About"
        line="Curiosity required."
        tag="Anxiety optional"
        tone="tag-ink"
        picture={
          <Print
            {...junePhotos[2]}
            tilt={2.5}
            className="mx-auto aspect-[3/4] w-64 sm:w-80"
          />
        }
      >
        <p className="text-lg font-semibold sm:text-xl">
          We take the fuss out of AI. At your office, on your phone, or in our
          room in Salt Lake.
        </p>
      </PageHero>

      <Scene bg="sc-gingham">
        <Heading line="Who" tag="we are" />
        <Cast className="mt-10" />
      </Scene>

      <Scene bg="sc-sky">
        <Heading line="Watch" tag={`@${BRAND.handle}`} tone="tag-ink" className="text-[6.2vw]" />
        <div className="mt-8">
          <Reels />
        </div>
      </Scene>

      <Scene bg="sc-paper">
        <Heading line="Say hello" />
        <ul className="mt-9 grid gap-4 md:grid-cols-3">
          {contacts.map(({ icon: Icon, text, href }) => (
            <li key={href}>
              <a
                href={href}
                className="slab flex h-full items-center gap-4 p-5 font-semibold leading-snug transition-transform hover:-translate-y-1"
              >
                <Icon className="size-7 flex-none text-[#cf2230]" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{text}</span>
              </a>
            </li>
          ))}
        </ul>
      </Scene>

      <QuoteBand />
    </SiteShell>
  );
}
