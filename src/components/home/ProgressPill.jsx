import { cn } from "@/lib/utils";
import LogoMark from "@/components/common/LogoMark";

export default function ProgressPill({ text, pct = 100, size = "md", className }) {
    return (
        <span
            role="progressbar"
            aria-label={text}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className={cn(
                "relative inline-flex items-center overflow-hidden rounded-full border bg-card font-medium text-muted-foreground",
                size === "lg" ? "gap-3 px-6 py-3 text-sm shadow-lg" : "gap-2 px-3 py-1 text-xs",
                className
            )}
        >
            <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 bg-primary/20"
                style={{ width: `${pct}%` }}
            />
            <LogoMark
                className={cn(
                    "relative",
                    size === "lg" ? "size-6 motion-safe:animate-pulse" : "size-4"
                )}
            />
            <span className="relative">{text}</span>
            <span className="relative min-w-9 text-right font-mono tabular-nums text-foreground">
                {pct}%
            </span>
        </span>
    );
}