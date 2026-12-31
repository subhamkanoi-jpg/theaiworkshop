/**
 * Writes crawlable HTML shells and public discovery files from workshop.json.
 * Keeping the booking shell here prevents old event copy surviving a title change.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const w = JSON.parse(readFileSync(join(root, "workshop.json"), "utf8"));
const pack = JSON.parse(readFileSync(join(root, "src/seo/elmo.json"), "utf8"));
// One host for canonicals, sitemap, JSON-LD @ids and share URLs. Splitting
// these between www and non-www is what splits the ranking signal, so the
// value lives in workshop.json and nothing here hardcodes a host.
const origin = w.origin;
const brand = w.brand.name;
const corp = w.corporate;
const modified = w.seo.updated;
// Three share images: the brand card, the current workshop's card while its
// bookings are open, and the photograph of the room for the page about it.
const brandImage = `${origin}/assets/og-the-indian-ai-workshop.jpg`;
const eventImage = `${origin}${w.ogImage}`;
const roomImage = `${origin}/meetup1/group-selfie.jpg`;
const EVENT_PAGES = ["workshop", "book", "share"];
const closed = w.bookingClosed === true;
const imageFor = (key) =>
  key === "room" ? roomImage : !closed && EVENT_PAGES.includes(key) ? eventImage : brandImage;
const imageAlt = {
  [brandImage]: `${brand}: a yellow Kolkata taxi and four cartoon office workers`,
  [eventImage]: "",
  [roomImage]: "People at our first workshop, June 2026",
};
const write = (file, value) => writeFileSync(join(root, file), value, "utf8");
const json = (file, value) =>
  write(file, JSON.stringify(value, null, 2) + "\n");
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
// Date parts come from dateIso and timeLabel, so a new workshop date or time
// reaches every title, description and sentence below without a second edit.
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const [year, monthNumber, dayNumber] = w.dateIso.split("-").map(Number);
const monthName = MONTHS[monthNumber - 1];
const dayMonth = `${dayNumber} ${monthName}`;
if (!w.timeLabel.includes("–"))
  throw new Error(
    `workshop.json timeLabel must read "start – end" with an en dash, got ${JSON.stringify(w.timeLabel)}`,
  );
const startTime = w.timeLabel.split("–")[0].trim();
const status = "Bookings closed. The next workshop date has not been announced.";
const facts = `${w.dateLabel}, ${w.timeLabel}. ${w.location}. ${closed ? status : `${w.totalSeats} seats. ₹${w.price}.`}`;
const archivedDescription = `Past workshop: ${w.title}, ${dayMonth} ${year}, Salt Lake, Kolkata. ${status}`;
const history = w.seo.history;
const corporateLine = `${corp.sub} ${corp.steps.join(". ")}.`;
const descriptions = {
  home: w.seo.homeDescription,
  workshop: closed ? archivedDescription : w.seo.workshopDescription,
  book: closed ? archivedDescription : `Reserve ${w.title}. ${facts} ${w.seo.bookTail}`,
  path: "Three Sunday workshops in Salt Lake, Kolkata so far: websites, AI video ads and AI automation. One project each time, no coding.",
  room: "Photos from our first workshop in Salt Lake, Kolkata, June 2026: the room, the hosts, and the websites people made that day.",
  host: `Captain a table at ${brand} in Salt Lake, Kolkata. Eight people, one table: you guide, they build.`,
  about: `Yogesh, Neeraj and Subham Kanoi run ${brand} in Kolkata. AI sessions for company teams, Sunday workshops, and @${w.brand.handle} on Instagram and YouTube.`,
  kolkata: `Looking for an AI course in Kolkata? Learn in person, in plain words, with no coding: a half-day session at your office, or a Sunday workshop in Salt Lake.`,
  answers: w.seo.answersDescription,
  share: closed ? `Know a team stuck on AI? Send them ${brand}: a half-day AI session at their office in Kolkata.` : `Invite a friend to ${w.title}. ${facts} ${w.seo.shareTail}`,
};
const titles = {
  home: w.seo.homeTitle,
  workshop: `${w.title} | ${dayMonth}, Kolkata`,
  book: closed ? `Bookings Closed | ${brand}` : `Book Your Seat | ${w.title}, ${dayMonth}`,
  path: `Sunday AI Workshops in Kolkata | ${brand}`,
  room: "The Room | Our First AI Workshop, June 2026",
  host: `Host a Table | ${brand}`,
  about: `About Us | ${brand}`,
  kolkata: `Learn AI in Kolkata | ${brand}`,
  answers: `Questions and Answers | ${brand}`,
  share: `Share | ${brand}`,
};
const pages = Object.fromEntries(
  Object.keys(titles).map((key) => [
    key,
    {
      path: key === "home" ? "/" : `/${key}`,
      title: titles[key],
      description: descriptions[key],
      ogTitle: key === "home" ? w.seo.homeOgTitle : titles[key],
      ogDescription: descriptions[key],
      ogImage: imageFor(key),
    },
  ]),
);
json("src/seo/pages.json", pages);
pack.brand.name = brand;
pack.brand.aliases = [...new Set([brand, w.brand.handle, w.brand.formerName, ...pack.brand.aliases])];
pack.personas = w.seo.personas;
const promptsFrom = (faqs, tag, cite) =>
  faqs.map((faq, index) => ({
    id: `${tag}-question-${index + 1}`,
    value: faq.q,
    tags: [tag, "beginner"],
    cite,
    answer: faq.a,
  }));
// /answers shows the two groups under their own headings, by tag.
pack.prompts = [
  ...promptsFrom(corp.faqs, "company", "/"),
  ...promptsFrom(w.faqs, "workshop", "/workshop"),
];
json("src/seo/elmo.json", pack);
const question = (faq) => ({
  "@type": "Question",
  name: faq.q,
  acceptedAnswer: { "@type": "Answer", text: faq.a },
});
// One FAQPage per page, never two, and it declares exactly the questions that
// page renders: home the company questions, /workshop the five that decide a
// booking, /answers all of them, /kolkata the travel set while bookings are open.
const PRIMARY_FAQ_COUNT = 5;
const faqsByPage = {
  home: corp.faqs,
  workshop: w.faqs.slice(0, PRIMARY_FAQ_COUNT),
  answers: [...corp.faqs, ...w.faqs],
  ...(!closed && { kolkata: w.localFaqs }),
};
const faqSchemaFor = (key) => ({
  "@type": "FAQPage",
  "@id": `${origin}${key === "home" ? "/" : `/${key}`}#faq`,
  mainEntity: faqsByPage[key].map(question),
});
// One address for every entity on the site. A local pack is built on NAP
// agreement, so Organization, LocalBusiness and the Event's Place all read
// this object rather than restating a street.
const address = {
  "@type": "PostalAddress",
  streetAddress: w.venue.streetAddress,
  addressLocality: w.venue.addressLocality,
  addressRegion: w.venue.addressRegion,
  postalCode: w.venue.postalCode,
  addressCountry: w.venue.addressCountry,
};
const geo = {
  "@type": "GeoCoordinates",
  latitude: w.venue.latitude,
  longitude: w.venue.longitude,
};
const organization = {
  "@type": "EducationalOrganization",
  "@id": `${origin}/#organization`,
  name: brand,
  alternateName: [w.brand.formerName, w.brand.handle, "AI Workshop Kolkata"],
  url: origin,
  description: w.mission,
  telephone: w.phoneTel,
  email: w.supportEmail,
  address,
  logo: `${origin}/logo-icon.png`,
  image: brandImage,
  sameAs: [w.brand.instagram, w.brand.youtube],
};
const kolkata = {
  "@type": "City",
  name: "Kolkata",
  containedInPlace: { "@type": "State", name: "West Bengal" },
};
// No price: the page asks companies to request a quote, so the schema does too.
const service = {
  "@type": "Service",
  "@id": `${origin}/#corporate`,
  name: "Half-day AI session for company teams",
  serviceType: "Corporate AI training",
  description: corporateLine,
  url: `${origin}/#quote`,
  provider: { "@id": `${origin}/#organization` },
  areaServed: kolkata,
  audience: {
    "@type": "BusinessAudience",
    audienceType: corp.teams.map((team) => team.name).join(", "),
  },
};
// EducationEvent rather than a bare Event: it is a subtype, so it still
// satisfies every Event consumer, and it tells Google what kind of event
// this is.
const event = {
  "@type": "EducationEvent",
  "@id": `${origin}/#event`,
  name: w.eventName,
  description: w.eventDescription,
  startDate: w.startDate,
  endDate: w.endDate,
  doorTime: w.doorTime,
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  eventStatus: "https://schema.org/EventScheduled",
  url: `${origin}/workshop`,
  image: [eventImage, roomImage],
  maximumAttendeeCapacity: w.totalSeats,
  inLanguage: "en-IN",
  isAccessibleForFree: false,
  organizer: {
    "@type": "Organization",
    name: brand,
    url: origin,
    "@id": `${origin}/#organization`,
  },
  performer: {
    "@type": "Person",
    name: w.lead.name,
    jobTitle: w.lead.role,
    worksFor: { "@type": "Organization", name: w.lead.org },
  },
  location: {
    "@type": "Place",
    name: w.venue.name,
    address,
    geo,
    hasMap: w.venue.hasMap,
  },
  ...(!closed && { offers: {
    "@type": "Offer",
    url: `${origin}/book`,
    price: String(w.price),
    priceCurrency: "INR",
    availability: "https://schema.org/InStock",
    validFrom: w.offerValidFrom,
  } }),
};
const faqListHtml = (list) =>
  list.map((faq) => `<h3>${esc(faq.q)}</h3><p>${esc(faq.a)}</p>`).join("\n");
const faqHtml = faqListHtml(w.faqs);
const list = (items) => `<ul>${items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
const corporateHtml = `<h2>One team, half a day, at your office</h2><p>${esc(corporateLine)}</p>${list(corp.teams.map((team) => `${team.name}: ${team.covers}`))}<h2>What stays with your team</h2>${list(corp.takeaways)}`;
const gettingThereHtml = `<h2>Find us</h2><p>${esc(w.venue.name)}, ${esc(w.venue.streetAddress)}, ${esc(w.venue.addressLocality)}, ${esc(w.venue.addressRegion)} ${esc(w.venue.postalCode)}. <a href="${esc(w.venue.hasMap)}">Open the map</a>.</p>`;
const agendaHtml = `<ol>${w.agenda.map((step) => `<li><strong>${esc(step.time)}: ${esc(step.title)}</strong><p>${esc(step.body)}</p></li>`).join("")}</ol>`;
const workshopHtml = `<h2>${esc(w.title)}</h2><p>${esc(w.description)}</p><p>${esc(facts)}</p><h2>What you build</h2>${list(w.outcomes)}${closed ? "" : `<h3>What to bring</h3><p>${esc(w.bringLabel)}</p>`}`;
const pastHtml = `<h2>Our workshops so far</h2><p>${esc(history)}</p>`;
const latestHtml = `<h2>${closed ? "Latest" : "Next"} Sunday workshop</h2><p>${esc(w.title)}. ${esc(facts)}</p>`;
const contactHtml = `<p><a href="tel:${esc(w.phoneTel)}">${esc(w.phoneDisplay)}</a> · <a href="mailto:${esc(w.supportEmail)}">${esc(w.supportEmail)}</a> · <a href="${esc(w.brand.instagram)}">Instagram</a> · <a href="${esc(w.brand.youtube)}">YouTube</a></p>`;
const linksHtml = `<p><a href="/">For companies</a> · <a href="/path">Sunday workshops</a> · <a href="/workshop">${esc(w.title)}</a> · <a href="/room">The room</a> · <a href="/about">About</a> · <a href="/answers">Answers</a></p>`;
// Crawlable text for each page: what that page is about, not the whole site.
const bodyHtml = {
  home: corporateHtml + pastHtml,
  workshop: `${workshopHtml}<h2>${esc(w.seo.planHeading)}</h2>${agendaHtml}${pastHtml}`,
  book: workshopHtml,
  path: pastHtml + latestHtml,
  room: pastHtml,
  host: latestHtml,
  about: corporateHtml + gettingThereHtml,
  kolkata: corporateHtml + latestHtml + gettingThereHtml,
  answers: latestHtml,
  share: closed ? corporateHtml : workshopHtml,
};

for (const [key, page] of Object.entries(pages)) {
  const graphs = [
    organization,
    {
      "@type": "WebSite",
      "@id": `${origin}/#website`,
      name: brand,
      alternateName: w.brand.formerName,
      url: origin,
      inLanguage: "en-IN",
      publisher: { "@id": `${origin}/#organization` },
    },
    {
      "@type": "WebPage",
      name: page.title,
      description: page.description,
      url: origin + page.path,
      dateModified: modified,
    },
  ];
  // Home is about the company session, so it carries a workshop only while one
  // can be booked.
  if (["workshop", "book"].includes(key) || (key === "home" && !closed)) graphs.push(event);
  if (["home", "about", "kolkata"].includes(key)) graphs.push(service);
  if (["home", "kolkata"].includes(key))
    graphs.push({
      "@type": "LocalBusiness",
      "@id": `${origin}/#localbusiness`,
      name: brand,
      alternateName: w.brand.formerName,
      address,
      geo,
      hasMap: w.venue.hasMap,
      telephone: w.phoneTel,
      email: w.supportEmail,
      url: origin,
      image: brandImage,
      priceRange: "₹₹",
      areaServed: kolkata,
      sameAs: [w.brand.instagram, w.brand.youtube],
    });
  if (faqsByPage[key]) graphs.push(faqSchemaFor(key));
  const structured = JSON.stringify(
    { "@context": "https://schema.org", "@graph": graphs },
    null,
    2,
  ).replace(/</g, "\\u003c");
  const fallback = `<h1>${esc(key === "home" ? w.seo.homeHeading : page.title.split(" | ")[0])}</h1><p>${esc(descriptions[key])}</p>${bodyHtml[key]}${faqsByPage[key] ? `<h2>Questions and answers</h2>${faqListHtml(faqsByPage[key])}` : ""}${contactHtml}${linksHtml}`;
  write(
    key === "home" ? "index.html" : `${key}.html`,
    `<!DOCTYPE html>
<html lang="en-IN" class="bg-background">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="facebook-domain-verification" content="%VITE_META_DOMAIN_VERIFICATION%" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}" />
  <link rel="canonical" href="${origin}${page.path}" />
  <meta name="robots" content="${key === "book" ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"}" />
  <meta name="theme-color" content="#17150f" />
  <meta name="geo.region" content="IN-WB" />
  <meta name="geo.placename" content="Salt Lake, Kolkata" />
  <meta name="geo.position" content="${w.venue.latitude};${w.venue.longitude}" />
  <meta name="ICBM" content="${w.venue.latitude}, ${w.venue.longitude}" />
  <meta property="og:site_name" content="${esc(brand)}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="en_IN" />
  <meta property="og:title" content="${esc(page.ogTitle)}" />
  <meta property="og:description" content="${esc(page.ogDescription)}" />
  <meta property="og:url" content="${origin}${page.path}" />
  <meta property="og:image" content="${page.ogImage}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="${page.ogImage === roomImage ? "900" : "630"}" />
  <meta property="og:image:alt" content="${esc(imageAlt[page.ogImage] || `${w.title}, ${dayMonth} ${year}, Salt Lake, Kolkata`)}" />
  <meta property="article:modified_time" content="${modified}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(page.ogTitle)}" />
  <meta name="twitter:description" content="${esc(page.ogDescription)}" />
  <meta name="twitter:image" content="${page.ogImage}" />
  <link rel="alternate" type="application/rss+xml" title="${esc(brand)}" href="${origin}/feed.xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Pixelify+Sans:wght@600&family=Poppins:wght@400;500;600;700&family=Saira+Stencil+One&display=swap" rel="stylesheet" />
  <script type="application/ld+json">${structured}</script>
</head>
<body class="font-sans">
  <noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=%VITE_META_PIXEL_ID%&amp;ev=PageView&amp;noscript=1" alt="" /></noscript>
  <main id="geo-fallback" style="max-width:48rem;margin:auto;padding:2rem;font-family:system-ui;line-height:1.6">${fallback}</main>
  <div id="root"></div>
${key === "book" && !closed ? '<script src="https://checkout.razorpay.com/v1/checkout.js"></script>' : ""}
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>\n`,
  );
}

json("public/ai/faq.json", {
  name: `${brand}: questions and answers`,
  url: `${origin}/answers`,
  faqs: pack.prompts.map((p) => ({ question: p.value, answer: p.answer })),
});
json("public/ai/summary.json", {
  name: brand,
  formerly: w.brand.formerName,
  description: w.mission,
  url: origin,
  updated: modified,
  offline_only: true,
  location: w.location,
  contact: { email: w.supportEmail, telephone: w.phoneTel },
  channels: [w.brand.instagram, w.brand.youtube],
  company_session: { what: corp.sub, keeps: corp.takeaways, price: "On request" },
  [closed ? "last_workshop" : "next_workshop"]: {
    title: w.title,
    date: w.dateIso,
    startDate: w.startDate,
    endDate: w.endDate,
    ...(closed ? { bookings: "closed" } : { priceINR: w.price, seats: w.totalSeats }),
    artifact: w.artifact,
  },
});
json("public/ai/service.json", {
  name: brand,
  description: w.mission,
  url: origin,
  capabilities: [
    "Half-day AI session for one company team, at their office in Kolkata",
    ...corp.takeaways.map((item) => `After the company session: ${item}`),
    "Sunday AI workshops for people with no coding background, Salt Lake, Kolkata",
    ...w.outcomes,
  ],
  ...(closed ? { last_workshop: w.title, bookings: "closed" } : { next_workshop: w.title, priceINR: w.price }),
  updated: modified,
});
const links = Object.entries(pages)
  .filter(([key]) => key !== "book")
  .map(
    ([, page]) =>
      `- [${page.title}](${origin}${page.path}): ${page.description}`,
  )
  .join("\n");
const faqText = [...corp.faqs, ...w.faqs].map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n");
const bullets = (items) => items.map((item) => `- ${item}`).join("\n");
const corporateText = `## For companies\n\n${corporateLine}\n\n${bullets(corp.teams.map((team) => `${team.name}: ${team.covers}`))}\n\nYour team keeps:\n\n${bullets(corp.takeaways)}\n\nAsk for a quote: ${origin}/#quote or ${w.phoneDisplay}.`;
const brief = `# ${brand}\n\n> ${w.mission}\n\nFormerly ${w.brand.formerName}. Updated ${modified}.\n\n${corporateText}\n\n## ${closed ? "Past workshop" : "Next workshop"}\n\n${w.title}\n\n${facts}\n\n${w.description}\n\n## ${closed ? "What participants took home" : "What participants take home"}\n\n${bullets(w.outcomes)}\n\n## Earlier workshops\n\n${history}\n\n${closed ? "" : `## Preparation\n\n${w.bringLabel}\n\n`}## Pages\n\n${links}\n\n## Channels\n\n- [Instagram](${w.brand.instagram})\n- [YouTube](${w.brand.youtube})\n\n## Optional\n\n- [About in Markdown](${origin}/about.md)\n- [Kolkata in Markdown](${origin}/kolkata.md)\n- [Full public brief](${origin}/llms-full.txt)\n\n## Questions\n\n${faqText}\n`;
write("public/llms.txt", brief);
write(
  "public/llms-full.txt",
  `${brief}\n## Session plan\n\n${w.agenda.map((a) => `### ${a.time}: ${a.title}\n\n${a.body}`).join("\n\n")}\n\n## Before the session\n\n${w.prep.map((item) => `- ${item}`).join("\n")}\n\n## Contact\n\n${w.phoneDisplay} · ${w.supportEmail}\n\nLed by ${w.lead.name}, ${w.lead.role} at ${w.lead.org}. Hosts: Yogesh Kanoi, Neeraj Kanoi, Subham Kanoi.\n\n## Scope\n\n${w.seo.scope}\n`,
);
for (const key of ["about", "kolkata", "answers"])
  write(
    `public/${key}.md`,
    `# ${titles[key]}\n\n${descriptions[key]}\n\n${corporateText}\n\n## Sunday workshops\n\n${w.title}. ${facts}\n\n${history}\n\n${faqText}\n\n[Workshop details](${origin}/workshop)\n`,
  );
write(
  "public/.well-known/ai.txt",
  `${brand}\n${w.mission}\nPublic brief: ${origin}/llms.txt\n${closed ? "Past workshop" : "Current workshop"}: ${origin}/workshop\nUpdated: ${modified}\n`,
);
write(
  "public/feed.xml",
  `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(brand)}</title><link>${origin}</link><description>${esc(w.mission)}</description><item><title>${esc(w.title)}</title><link>${origin}/workshop</link><guid>${origin}/workshop#${w.slug}</guid><description>${esc(w.description + " " + facts)}</description></item></channel></rss>\n`,
);
write(
  "public/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.entries(
    pages,
  )
    .filter(([key]) => key !== "book")
    .map(
      ([, page]) =>
        `<url><loc>${origin}${page.path}</loc><lastmod>${modified}</lastmod></url>`,
    )
    .join("")}</urlset>\n`,
);
console.log(
  "Synchronized page shells, search answers, and public discovery files from workshop.json",
);
