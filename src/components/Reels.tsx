import { Play } from "lucide-react";
import { BRAND } from "@/config";
import { Pic } from "@/components/pop";

/** Reels already published on Instagram, shown as their own covers. */
const reels = [
  {
    href: "https://www.instagram.com/reel/Dhlv--yy-nv/",
    cover: "/pop/reel-launch.webp",
    title: "Meet the Kanoi brothers",
  },
  {
    href: "https://www.instagram.com/reel/DaSlmP6yLSv/",
    cover: "/pop/reel-june.webp",
    title: "Our first workshop",
  },
];

const play =
  "grid place-items-center rounded-full border-[3px] border-[#17150f] bg-[#ffc437] text-[#17150f] transition-transform group-hover:scale-110";

export function Reels() {
  return (
    <div className="grid items-end gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
      <a
        href={BRAND.youtube}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Watch us on YouTube"
        className="group relative mx-auto block w-full max-w-xl"
      >
        <Pic src="/pop/tv.webp" width={788} height={770} className="h-auto w-full" />
        <span className="absolute left-[10.5%] top-[37%] block h-[45%] w-[65%] overflow-hidden rounded-[9%/12%]">
          <Pic
            src="/pop/on-air.webp"
            alt="Subham and Yogesh Kanoi in the studio, under the Indian AI Workshop board"
            width={720}
            height={528}
            className="h-full w-full object-cover object-bottom"
          />
          <span className={`absolute left-1/2 top-1/2 size-16 -translate-x-1/2 -translate-y-1/2 ${play}`}>
            <Play className="ml-1 size-7 fill-current" />
          </span>
        </span>
      </a>
      <ul className="grid grid-cols-2 gap-4 sm:gap-6">
        {reels.map((reel, i) => (
          <li key={reel.href} className={i ? "rotate-2" : "-rotate-2"}>
            <a
              href={reel.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${reel.title}, on Instagram`}
              className="slab group relative block overflow-hidden"
            >
              <Pic
                src={reel.cover}
                width={540}
                height={960}
                className="aspect-[9/16] w-full object-cover"
              />
              <span className={`absolute bottom-3 right-3 size-12 ${play}`}>
                <Play className="ml-0.5 size-5 fill-current" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
