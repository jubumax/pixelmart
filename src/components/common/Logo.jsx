import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Logo({ className, href = "/", inverted = false }) {
  const fill = inverted ? "fill-background" : "fill-foreground";
  const stroke = inverted ? "stroke-background" : "stroke-foreground";

  return (
    <Link
      href={href}
      aria-label="PixelMart home"
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        aria-hidden="true"
        className="overflow-visible transition-transform duration-300 ease-soft motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-110"
      >
        <rect
          x="2"
          y="2"
          width="11"
          height="11"
          rx="3"
          className={cn(
            fill,
            "transition-transform duration-300 ease-soft motion-safe:group-hover:-translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
          )}
        />
        <rect
          x="15"
          y="2"
          width="11"
          height="11"
          rx="3"
          className="fill-primary transition-transform duration-300 ease-soft motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
        />
        <rect
          x="2"
          y="15"
          width="11"
          height="11"
          rx="3"
          className="fill-secondary transition-transform duration-300 ease-soft motion-safe:group-hover:-translate-x-0.5 motion-safe:group-hover:translate-y-0.5"
        />
        <rect
          x="16"
          y="16"
          width="9"
          height="9"
          rx="2.5"
          strokeWidth="2"
          className={cn(
            "fill-none origin-center transition-transform duration-500 ease-soft [transform-box:fill-box] motion-safe:group-hover:rotate-90 motion-safe:group-hover:scale-110",
            stroke
          )}
        />
      </svg>

      <span
        className={cn(
          "font-heading text-xl font-semibold tracking-tight transition-transform duration-300 ease-soft motion-safe:group-hover:translate-x-0.5",
          inverted ? "text-background" : "text-foreground"
        )}
      >
        PixelMart
      </span>
    </Link>
  );
}