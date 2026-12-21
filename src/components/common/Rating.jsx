import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Rating({ value = 0, count = 0, className }) {
    const hasReviews = count > 0;

    return (
        <span
            className={cn("inline-flex items-center gap-1 text-sm", className)}
            aria-label={
                hasReviews
                    ? `Rated ${value.toFixed(1)} out of 5 from ${count} reviews`
                    : "No reviews yet"
            }
        >
            <Star
                className={cn(
                    "size-4",
                    hasReviews ? "fill-warning text-warning" : "text-muted-foreground"
                )}
                aria-hidden="true"
            />
            {hasReviews ? (
                <>
                    <span className="font-semibold tabular-nums">{value.toFixed(1)}</span>
                    <span className="text-muted-foreground tabular-nums">({count})</span>
                </>
            ) : (
                <span className="text-muted-foreground">New</span>
            )}
        </span>
    );
}