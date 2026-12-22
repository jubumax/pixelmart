import { cn } from "@/lib/utils";

export default function StatCard({
    label,
    value,
    hint,
    icon: Icon,
    tone = "default",
    className,
}) {
    const toneClass = {
        default: "bg-muted text-foreground",
        primary: "bg-primary/15 text-primary-ink",
        secondary: "bg-secondary/15 text-secondary",
        success: "bg-success/15 text-success",
        warning: "bg-warning/15 text-warning",
    }[tone];

    return (
        <div
            className={cn(
                "rounded-2xl border bg-card p-5 transition-shadow hover:shadow-soft",
                className
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {label}
                </p>
                {Icon && (
                    <span
                        className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-xl",
                            toneClass
                        )}
                    >
                        <Icon className="size-4" />
                    </span>
                )}
            </div>

            <p className="mt-3 font-heading text-2xl font-semibold tabular-nums md:text-3xl">
                {value}
            </p>
            {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
    );
}
