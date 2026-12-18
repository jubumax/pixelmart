import { cn } from "@/lib/utils";

const tiles = ["bg-foreground", "bg-primary", "bg-secondary", "bg-muted-foreground/40"];

export default function Loader({
    label = "Loading",
    fullScreen = false,
    className,
}) {
    return (
        <div
            role="status"
            aria-live="polite"
            className={cn(
                "flex flex-col items-center justify-center gap-5",
                fullScreen ? "min-h-screen" : "min-h-[50vh]",
                className
            )}
        >
            <div className="grid grid-cols-2 gap-1.5" aria-hidden="true">
                {tiles.map((color, i) => (
                    <span
                        key={color}
                        className={cn(
                            "size-4 animate-pulse rounded-[5px] motion-reduce:animate-none",
                            color
                        )}
                        style={{ animationDelay: `${i * 150}ms` }}
                    />
                ))}
            </div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                {label}
            </p>
        </div>
    );
}