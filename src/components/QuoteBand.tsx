import { ArrowRight } from "lucide-react";
import { Heading, Pic } from "@/components/pop";

/** The closing scene of every inside page. */
export function QuoteBand() {
  return (
    <section className="scene sc-marigold border-b-0">
      <div className="mx-auto grid max-w-6xl items-end gap-6 px-4 pt-14 text-center sm:px-6 md:grid-cols-2">
        <div className="pb-4 md:pb-16">
          <Heading line="We come to" tag="your office" />
          <a href="/#quote" className="btn btn-white mt-7">
            Get a quote <ArrowRight className="size-5" />
          </a>
        </div>
        <Pic
          src="/pop/taxi.webp"
          width={814}
          height={554}
          className="relative z-10 mx-auto -mb-1 h-auto w-72 sm:w-[27rem]"
        />
      </div>
      <div className="road absolute inset-x-0 bottom-0 -z-10 h-16" aria-hidden />
    </section>
  );
}
