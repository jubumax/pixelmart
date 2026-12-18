import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Logo({ className, href = "/", inverted = false }) {
  const fill = inverted ? "fill-background" : "fill-foreground";
  const stroke = inverted ? "stroke-background" : "stroke-foreground";

  return (
    <Link
      href={href}
      aria-label="PixelMart home"
      className={cn("inline-flex items-center gap-2.5", className)}
    >
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect x="2" y="2" width="11" height="11" rx="3" className={fill} />
        <rect x="15" y="2" width="11" height="11" rx="3" className="fill-primary" />
        <rect x="2" y="15" width="11" height="11" rx="3" className="fill-secondary" />
        <rect
          x="16"
          y="16"
          width="9"
          height="9"
          rx="2.5"
          strokeWidth="2"
          className={cn("fill-none", stroke)}
        />
      </svg>
      
      <span
        className={cn(
          "font-heading text-xl font-semibold tracking-tight",
          inverted ? "text-background" : "text-foreground"
        )}
      >
        PixelMart
      </span>
    </Link>
  );
}