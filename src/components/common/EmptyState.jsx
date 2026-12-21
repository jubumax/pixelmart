import { cn } from "@/lib/utils";

export default function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className,
}) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card/50 px-6 py-16 text-center",
                className
            )}
        >
            {Icon && (
                <span className="mb-5 flex size-12 items-center justify-center rounded-2xl border bg-card shadow-soft">
                    <Icon className="size-5 text-muted-foreground" aria-hidden="true" />
                </span>
            )}

            <h3 className="font-heading text-xl font-semibold">{title}</h3>

            {description && (
                <p className="mt-2 max-w-md text-sm text-muted-foreground">
                    {description}
                </p>
            )}

            {action && <div className="mt-6">{action}</div>}
        </div>
    );
}