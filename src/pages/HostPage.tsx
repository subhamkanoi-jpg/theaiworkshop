import { BecomeHost } from "@/components/BecomeHost";
import { PageHero } from "@/components/PageHero";
import { SiteShell } from "@/components/SiteChrome";
import { Pic, Scene } from "@/components/pop";
import { usePageSeo } from "@/hooks/usePageSeo";

export default function HostPage() {
  usePageSeo("host");
  return (
    <SiteShell current="host" sticky={false}>
      <PageHero
        bg="sc-marigold"
        crumb="Host"
        line="Captain a table."
        tag="Then teach"
        tone="tag-blue"
        picture={
          <Pic
            src="/pop/blackboard.webp"
            width={418}
            height={473}
            eager
            className="mx-auto h-56 w-auto sm:h-80"
          />
        }
      >
        <p className="text-lg font-semibold sm:text-xl">
          Eight people, one table. You guide. They build.
        </p>
      </PageHero>
      <Scene bg="sc-cream">
        <BecomeHost />
      </Scene>
    </SiteShell>
  );
}
