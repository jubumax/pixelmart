import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

function getPageNumbers(current, total) {
    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages = new Set([1, total, current, current - 1, current + 1]);
    const sorted = Array.from(pages)
        .filter((p) => p >= 1 && p <= total)
        .sort((a, b) => a - b);

    const out = [];
    for (let i = 0; i < sorted.length; i++) {
        if (i > 0 && sorted[i] - sorted[i - 1] > 1) out.push("...");
        out.push(sorted[i]);
    }
    return out;
}

/**
 * Reusable pagination control.
 * Supports either URL-based navigation (pass `hrefForPage`) or callback state (pass `onPageChange`).
 */
export default function Pagination({
    page = 1,
    totalPages = 1,
    total,
    limit,
    hrefForPage,
    onPageChange,
    className,
}) {
    if (totalPages <= 1) return null;

    const pages = getPageNumbers(page, totalPages);
    const start = total && limit ? (page - 1) * limit + 1 : null;
    const end = total && limit ? Math.min(page * limit, total) : null;

    const renderItem = (targetPage, content, { disabled = false, active = false, label } = {}) => {
        const classes = cn(
            "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors",
            active
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-foreground hover:border-foreground/50 hover:bg-accent",
            disabled && "pointer-events-none opacity-40"
        );

        if (disabled) {
            return (
                <span className={classes} aria-disabled="true" aria-label={label}>
                    {content}
                </span>
            );
        }

        if (hrefForPage) {
            return (
                <Link
                    href={hrefForPage(targetPage)}
                    className={classes}
                    aria-current={active ? "page" : undefined}
                    aria-label={label}
                >
                    {content}
                </Link>
            );
        }

        return (
            <button
                type="button"
                onClick={() => onPageChange?.(targetPage)}
                className={classes}
                aria-current={active ? "page" : undefined}
                aria-label={label}
            >
                {content}
            </button>
        );
    };

    return (
        <nav
            aria-label="Pagination"
            className={cn(
                "mt-8 flex flex-col items-center justify-between gap-4 border-t border-dashed pt-6 sm:flex-row",
                className
            )}
        >
            <p className="text-sm text-muted-foreground tabular-nums">
                {start && end && total ? (
                    <>
                        Showing <span className="font-medium text-foreground">{start}</span>–
                        <span className="font-medium text-foreground">{end}</span> of{" "}
                        <span className="font-medium text-foreground">{total}</span>
                    </>
                ) : (
                    <>
                        Page <span className="font-medium text-foreground">{page}</span> of{" "}
                        <span className="font-medium text-foreground">{totalPages}</span>
                    </>
                )}
            </p>

            <div className="flex flex-wrap items-center gap-1.5">
                {renderItem(page - 1, <ChevronLeft className="size-4" />, {
                    disabled: page <= 1,
                    label: "Previous page",
                })}

                {pages.map((item, idx) =>
                    item === "..." ? (
                        <span
                            key={`gap-${idx}`}
                            className="px-2 text-sm text-muted-foreground"
                        >
                            …
                        </span>
                    ) : (
                        <span key={item}>
                            {renderItem(item, item, {
                                active: item === page,
                                label: `Page ${item}`,
                            })}
                        </span>
                    )
                )}

                {renderItem(page + 1, <ChevronRight className="size-4" />, {
                    disabled: page >= totalPages,
                    label: "Next page",
                })}
            </div>
        </nav>
    );
}
