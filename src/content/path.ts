import { BOOKING_CLOSED, WORKSHOP_CHAPTER, WORKSHOP_MONTH, workshopContent } from "@/config";

type Workshop = {
  when: string;
  title: string;
  /** What people left with. */
  made: string;
  picture: string;
  href?: string;
};

export const archive: Workshop[] = [
  {
    when: "June 2026",
    title: "Websites",
    made: "Live the same day",
    picture: "/pop/laptop.webp",
    href: "/room",
  },
  {
    when: "September 2026",
    title: "AI video ads",
    made: "One vertical ad each",
    picture: "/pop/clapper.webp",
  },
  {
    when: `${WORKSHOP_MONTH} ${workshopContent.dateIso.slice(0, 4)}`,
    title: BOOKING_CLOSED ? "AI automation" : WORKSHOP_CHAPTER,
    made: "Leads, emails and a bot",
    picture: "/pop/robot.webp",
    href: "/workshop",
  },
];

export const briefLoop = [
  {
    n: "01",
    title: "Choose one task",
    body: "Start with something you actually do at work. Define what a useful result would look like.",
  },
  {
    n: "02",
    title: "Give it context",
    body: "Provide the facts, audience, language, and constraints. Leave out confidential information.",
  },
  {
    n: "03",
    title: "Build alongside us",
    body: "Follow the demonstration, try it on your own device, and ask for help when you get stuck.",
  },
  {
    n: "04",
    title: "Check and test",
    body: "Compare the result with the source. Try a second example before trusting a repeatable process.",
  },
  {
    n: "05",
    title: "Save and use again",
    body: "Take home the project and instructions. Use them on your next working day.",
  },
];

export const faqs = workshopContent.faqs;
