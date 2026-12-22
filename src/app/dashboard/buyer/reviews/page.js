"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, MessageSquare, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import Modal from "@/components/dashboard/Modal";
import { Button, buttonVariants } from "@/components/ui/button";
import { authFetch } from "@/lib/authFetch";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function BuyerReviewsPage() {
    const [reviews, setReviews] = useState([]);
    const [eligible, setEligible] = useState([]);
    const [loading, setLoading] = useState(true);

    const [modalOpen, setModalOpen] = useState(false);
    const [activeProduct, setActiveProduct] = useState(null);
    const [editingReview, setEditingReview] = useState(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const data = await authFetch("/reviews/mine");
            setReviews(data.reviews || []);
            setEligible(data.eligibleProducts || []);
        } catch (err) {
            toast.error(err.message || "Could not load reviews.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const openCreate = (product) => {
        setEditingReview(null);
        setActiveProduct(product);
        setRating(5);
        setComment("");
        setModalOpen(true);
    };

    const openEdit = (review) => {
        setEditingReview(review);
        setActiveProduct({
            productId: review.productId,
            name: review.productName,
        });
        setRating(review.rating);
        setComment(review.comment);
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editingReview) {
                await authFetch(`/reviews/${editingReview.id}`, {
                    method: "PATCH",
                    body: { rating, comment: comment.trim() },
                });
                toast.success("Review updated.");
            } else {
                await authFetch("/reviews", {
                    method: "POST",
                    body: {
                        productId: activeProduct.productId,
                        rating,
                        comment: comment.trim(),
                    },
                });
                toast.success("Review submitted.");
            }
            setModalOpen(false);
            await loadData();
        } catch (err) {
            toast.error(err.message || "Could not save review.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await authFetch(`/reviews/${id}`, { method: "DELETE" });
            toast.success("Review deleted.");
            await loadData();
        } catch (err) {
            toast.error(err.message || "Could not delete review.");
        }
    };

    if (loading) {
        return <div className="h-72 animate-pulse rounded-2xl border bg-muted/60" />;
    }

    return (
        <div className="space-y-8">
            {eligible.length > 0 && (
                <section className="rounded-2xl border bg-card p-6">
                    <h2 className="font-heading text-lg font-semibold">
                        Ready to Review ({eligible.length})
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Share feedback on digital assets you’ve already purchased.
                    </p>

                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                        {eligible.map((item) => (
                            <div
                                key={item.productId}
                                className="flex items-center gap-3 rounded-xl border bg-background p-3"
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={item.thumbnail}
                                    alt={item.name}
                                    className="size-14 shrink-0 rounded-lg bg-muted object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium">{item.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        by {item.sellerName}
                                    </p>
                                </div>
                                <Button size="sm" onClick={() => openCreate(item)}>
                                    Write Review
                                </Button>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section>
                <h2 className="font-heading text-lg font-semibold">
                    Submitted Reviews ({reviews.length})
                </h2>

                {reviews.length === 0 ? (
                    <div className="mt-4">
                        <EmptyState
                            icon={MessageSquare}
                            title="No reviews submitted yet"
                            description="Once you purchase a digital asset, you can leave a verified review here."
                            action={
                                <Link href="/explore" className={buttonVariants()}>
                                    Explore Products
                                </Link>
                            }
                        />
                    </div>
                ) : (
                    <div className="mt-4 space-y-4">
                        {reviews.map((review) => (
                            <article key={review.id} className="rounded-2xl border bg-card p-5">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        {review.productThumbnail && (
                                            /* eslint-disable-next-line @next/next/no-img-element */
                                            <img
                                                src={review.productThumbnail}
                                                alt={review.productName || "Product"}
                                                className="size-12 rounded-lg bg-muted object-cover"
                                            />
                                        )}
                                        <div>
                                            <Link
                                                href={`/products/${review.productId}`}
                                                className="font-heading text-base font-semibold hover:text-primary-ink"
                                            >
                                                {review.productName || "Digital Asset"}
                                            </Link>
                                            <p className="text-xs text-muted-foreground">
                                                {formatDate(review.createdAt)}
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

                                <div className="mt-4 flex gap-2 border-t border-dashed pt-3">
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => openEdit(review)}
                                    >
                                        <Pencil className="size-3.5" />
                                        Edit
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="text-destructive hover:text-destructive"
                                        onClick={() => handleDelete(review.id)}
                                    >
                                        <Trash2 className="size-3.5" />
                                        Delete
                                    </Button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editingReview ? "Edit Review" : `Review ${activeProduct?.name || ""}`}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-sm font-medium">Rating</label>
                        <div className="mt-2 flex gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className="rounded p-1"
                                >
                                    <Star
                                        className={cn(
                                            "size-6",
                                            star <= rating
                                                ? "fill-warning text-warning"
                                                : "text-border"
                                        )}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label htmlFor="buyer-review-comment" className="text-sm font-medium">
                            Comment
                        </label>
                        <textarea
                            id="buyer-review-comment"
                            rows={4}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                            required
                            minLength={5}
                            maxLength={1000}
                        />
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={saving}>
                            {saving && <Loader2 className="size-4 animate-spin" />}
                            {editingReview ? "Save Changes" : "Submit Review"}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
