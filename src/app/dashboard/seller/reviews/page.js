"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageSquare, Star } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import UserAvatar from "@/components/common/UserAvatar";
import { authFetch } from "@/lib/authFetch";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Select } from "@/components/ui/select";

export default function SellerReviewsPage() {
    const [reviews, setReviews] = useState([]);
    const [products, setProducts] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: 12 });
    const [productId, setProductId] = useState("");
    const [rating, setRating] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        authFetch("/seller/products?limit=50")
            .then((data) => setProducts(data.products || []))
            .catch(() => { });
    }, []);

    const loadReviews = useCallback(async (page = 1) => {
        setLoading(true);
        try {
            const qs = new URLSearchParams({ page: String(page), limit: "12" });
            if (productId) qs.set("productId", productId);
            if (rating) qs.set("rating", rating);
            const data = await authFetch(`/seller/reviews?${qs.toString()}`);
            setReviews(data.reviews || []);
            setPagination(data.pagination || { page: 1, totalPages: 1, total: 0, limit: 12 });
        } catch (err) {
            toast.error(err.message || "Could not load reviews.");
        } finally {
            setLoading(false);
        }
    }, [productId, rating]);

    useEffect(() => {
        loadReviews(1);
    }, [loadReviews]);

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="font-heading text-xl font-semibold">
                        Customer Reviews
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Read-only feedback left by verified buyers on your products.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Select
                        value={productId}
                        onChange={(e) => setProductId(e.target.value)}
                        className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
                    >
                        <option value="">All products</option>
                        {products.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.name}
                            </option>
                        ))}
                    </Select>

                    <Select
                        value={rating}
                        onChange={(e) => setRating(e.target.value)}
                        className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
                    >
                        <option value="">All ratings</option>
                        {[5, 4, 3, 2, 1].map((r) => (
                            <option key={r} value={String(r)}>
                                {r} Stars
                            </option>
                        ))}
                    </Select>
                </div>
            </div>

            {loading ? (
                <div className="h-64 animate-pulse rounded-2xl border bg-muted/60" />
            ) : reviews.length === 0 ? (
                <EmptyState
                    icon={MessageSquare}
                    title="No matching reviews"
                    description="Customer feedback for your products will appear here once buyers submit reviews."
                />
            ) : (
                <>
                    <div className="space-y-4">
                        {reviews.map((review) => (
                            <article
                                key={review.id}
                                className="rounded-2xl border bg-card p-5"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <UserAvatar
                                            user={{
                                                name: review.buyerName,
                                                image: review.buyerImage,
                                            }}
                                            size="sm"
                                        />
                                        <div>
                                            <p className="text-sm font-semibold">
                                                {review.buyerName}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                on{" "}
                                                <span className="font-medium text-foreground">
                                                    {review.productName}
                                                </span>{" "}
                                                • {formatDate(review.createdAt)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-0.5">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star
                                                key={i}
                                                className={cn(
                                                    "size-4",
                                                    i < review.rating
                                                        ? "fill-warning text-warning"
                                                        : "text-border"
                                                )}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <p className="mt-3 text-sm leading-relaxed text-foreground/90">
                                    {review.comment}
                                </p>
                            </article>
                        ))}
                    </div>

                    <Pagination
                        page={pagination.page}
                        totalPages={pagination.totalPages}
                        total={pagination.total}
                        limit={pagination.limit}
                        onPageChange={loadReviews}
                    />
                </>
            )}
        </div>
    );
}
