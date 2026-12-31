import elmo from "@/seo/elmo.json";
import { PageHero } from "@/components/PageHero";
import { QuoteBand } from "@/components/QuoteBand";
import { SiteShell } from "@/components/SiteChrome";
import { Heading, Pic, Scene } from "@/components/pop";
import { usePageSeo } from "@/hooks/usePageSeo";

const groups = [
  { title: "For companies", bg: "sc-paper", light: false, tag: "company" },
  { title: "Sunday workshops", bg: "sc-stripes", light: true, tag: "workshop" },
];

export default function AnswersPage() {
  usePageSeo("answers");

  return (
    <SiteShell current="answers">
      <PageHero
        bg="sc-sky"
        crumb="Answers"
        line="Ask us"
        tag="anything"
        picture={
          <Pic
            src="/pop/calm.webp"
            alt="A cartoon office worker, feet up, with chai and one laptop"
            width={689}
            height={797}
            eager
            className="mx-auto h-auto w-56 sm:w-72"
          />
        }
      />
      {groups.map((group) => (
        <Scene key={group.tag} bg={group.bg} className="max-w-3xl">
          <Heading line={group.title} light={group.light} />
          <div className="mt-9 grid gap-3">
            {elmo.prompts
              .filter((p) => p.tags.includes(group.tag))
              .map((p) => (
                <details key={p.id} id={p.id} className="qa">
                  <summary>{p.value}</summary>
                  <p>{p.answer}</p>
                </details>
              ))}
          </div>
        </Scene>
      ))}
      <QuoteBand />
    </SiteShell>
  );
}
