import Link from "next/link";
import { MessageSquareQuote, Star } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import UserAvatar from "@/components/common/UserAvatar";
import SectionShell from "@/components/home/SectionShell";
import FadeIn from "@/components/motion/FadeIn";
import { formatDate } from "@/lib/format";
import { loadSafely } from "@/lib/safe";
import { getFeaturedReviews } from "@/services/reviewService";

const shell = {
    eyebrow: "Verified Voices",
    title: "What buyers say about PixelMart",
    description: "Real reviews submitted by verified customers after purchasing and downloading assets.",
};

export function CustomerReviewsSkeleton() {
    return (
        <SectionShell {...shell}>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div
                        key={i}
                        className="h-56 animate-pulse rounded-2xl border bg-muted/60"
                    />
                ))}
            </div>
        </SectionShell>
    );
}

export default async function CustomerReviews() {
    const { data: reviews, failed } = await loadSafely(
        () => getFeaturedReviews(4),
        "Customer reviews"
    );

    if (failed || !reviews || reviews.length === 0) {
        return (
            <SectionShell {...shell}>
                <EmptyState
                    icon={MessageSquareQuote}
                    title="Buyer reviews are coming soon"
                    description="Once verified buyers review purchased assets, their feedback will appear here automatically."
                />
            </SectionShell>
        );
    }

    return (
        <SectionShell {...shell}>
            <FadeIn>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {reviews.map((review) => (
                        <article
                            key={review.id}
                            className="flex h-full flex-col rounded-2xl border bg-card p-6 transition-all duration-300 ease-soft hover:-translate-y-0.5 hover:shadow-soft"
                        >
                            <div className="flex items-center gap-0.5 text-warning" aria-label={`${review.rating} out of 5 stars`}>
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                        key={i}
                                        className={`size-4 ${
                                            i < review.rating
                                                ? "fill-warning text-warning"
                                                : "text-border"
                                        }`}
                                    />
                                ))}
                            </div>

                            <p className="mt-4 line-clamp-4 flex-1 text-sm leading-relaxed text-foreground/90">
                                “{review.comment}”
                            </p>

                            <div className="mt-5 border-t border-dashed pt-4">
                                <Link
                                    href={`/products/${review.productId}`}
                                    className="line-clamp-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary hover:underline"
                                >
                                    {review.productName || "View product"}
                                </Link>

                                <div className="mt-3 flex items-center gap-3">
                                    <UserAvatar
                                        user={{
                                            name: review.buyerName,
                                            image: review.buyerImage,
                                        }}
                                        size="sm"
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium">
                                            {review.buyerName}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {formatDate(review.createdAt)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </FadeIn>
        </SectionShell>
    );
}
