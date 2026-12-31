import type { CSSProperties, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The parts every page is built from. The look itself is in src/index.css;
 * pass scene and tag class names in full ("sc-sky", "tag-green") so Tailwind
 * keeps them.
 */

export function Scene({
  bg,
  id,
  className,
  children,
}: {
  bg: string;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn("scene", bg)}>
      <div
        className={cn(
          "mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20",
          className,
        )}
      >
        {children}
      </div>
    </section>
  );
}

export function Tag({
  tone,
  tilt = -2,
  className,
  children,
}: {
  tone?: string;
  tilt?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn("tag", tone, className)}
      style={{ "--tilt": `${tilt}deg` } as CSSProperties}
    >
      {children}
    </span>
  );
}

/** A plain line, then the punch line on a tilted tag. */
export function Heading({
  as: Element = "h2",
  line,
  tag,
  tone,
  light = false,
  className,
}: {
  as?: ElementType;
  line: string;
  tag?: string;
  tone?: string;
  light?: boolean;
  className?: string;
}) {
  return (
    <Element
      className={cn(
        "pop text-center text-[2.35rem] sm:text-6xl",
        light && "pop-light",
        className,
      )}
    >
      {line}
      {tag && (
        <>
          {" "}
          <br />
          <Tag tone={tone} className="mt-2">
            {tag}
          </Tag>
        </>
      )}
    </Element>
  );
}

/** Decorative unless given an alt. */
export function Pic({
  src,
  alt = "",
  className,
  eager = false,
  width,
  height,
  style,
}: {
  src: string;
  alt?: string;
  className?: string;
  eager?: boolean;
  width: number;
  height: number;
  style?: CSSProperties;
}) {
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={className}
      style={style}
    />
  );
}

export function Win({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("win", className)}>
      <div className="win-bar">
        <span>{title}</span>
        <i aria-hidden>×</i>
      </div>
      {children}
    </div>
  );
}

export function Print({
  src,
  alt,
  tilt,
  className,
}: {
  src: string;
  alt: string;
  tilt?: number;
  className?: string;
}) {
  return (
    <figure
      className={cn("print", className)}
      style={{ "--tilt": `${tilt ?? -1.5}deg` } as CSSProperties}
    >
      <img src={src} alt={alt} loading="lazy" decoding="async" />
    </figure>
  );
}
