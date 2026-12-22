"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, MessageSquare, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import UserAvatar from "@/components/common/UserAvatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROLES } from "@/constants/roles";
import { useAuth } from "@/hooks/useAuth";
import { apiFetch } from "@/lib/api";
import { authFetch } from "@/lib/authFetch";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

function StarPicker({ value, onChange }) {
    return (
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Select rating">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    onClick={() => onChange(star)}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    className="rounded p-0.5 transition-transform hover:scale-110"
                >
                    <Star
                        className={cn(
                            "size-6",
                            star <= value
                                ? "fill-warning text-warning"
                                : "text-border hover:text-warning/60"
                        )}
                    />
                </button>
            ))}
        </div>
    );
}

export default function ProductReviews({ productId, sellerId }) {
    const { user } = useAuth();
    const [reviews, setReviews] = useState([]);
    const [breakdown, setBreakdown] = useState({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);

    const [eligible, setEligible] = useState(false);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const loadReviews = useCallback(async () => {
        setLoading(true);
        try {
            const data = await apiFetch(`/reviews/product/${productId}?limit=20`);
            setReviews(data.reviews || []);
            setBreakdown(data.breakdown || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
            setTotal(data.pagination?.total ?? 0);
        } catch {
            // ignore silently
        } finally {
            setLoading(false);
        }
    }, [productId]);

    const checkEligibility = useCallback(async () => {
        if (!user || user.role !== ROLES.BUYER || user.id === sellerId) {
            setEligible(false);
            return;
        }
        try {
            const data = await authFetch("/reviews/mine");
            const canReview = (data.eligibleProducts || []).some(
                (p) => p.productId === productId
            );
            setEligible(canReview);
        } catch {
            setEligible(false);
        }
    }, [user, sellerId, productId]);

    useEffect(() => {
        loadReviews();
    }, [loadReviews]);

    useEffect(() => {
        checkEligibility();
    }, [checkEligibility]);

    const myReview = user ? reviews.find((r) => r.buyerId === user.id) : null;
    const showForm = Boolean(editingId) || (eligible && !myReview);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (comment.trim().length < 5) {
            toast.error("Please write at least 5 characters.");
            return;
        }
        setSubmitting(true);
        try {
            if (editingId) {
                await authFetch(`/reviews/${editingId}`, {
                    method: "PATCH",
                    body: { rating, comment: comment.trim() },
                });
                toast.success("Review updated.");
                setEditingId(null);
            } else {
                await authFetch("/reviews", {
                    method: "POST",
                    body: { productId, rating, comment: comment.trim() },
                });
                toast.success("Thanks for sharing your review!");
            }
            setComment("");
            setRating(5);
            await Promise.all([loadReviews(), checkEligibility()]);
        } catch (error) {
            toast.error(error.message || "Could not submit review.");
        } finally {
            setSubmitting(false);
        }
    };

    const startEdit = (review) => {
        setEditingId(review.id);
        setRating(review.rating);
        setComment(review.comment);
    };

    const handleDelete = async (id) => {
        try {
            await authFetch(`/reviews/${id}`, { method: "DELETE" });
            toast.success("Review deleted.");
            if (editingId === id) setEditingId(null);
            await Promise.all([loadReviews(), checkEligibility()]);
        } catch (error) {
            toast.error(error.message || "Could not delete review.");
        }
    };

    return (
        <section className="mt-14 border-t border-dashed pt-10" id="reviews">
            <div className="grid gap-10 lg:grid-cols-12">
                {/* Summary & breakdown */}
                <div className="lg:col-span-4">
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                        Verified Reviews
                    </p>
                    <h2 className="mt-2 font-heading text-2xl font-semibold">
                        Customer feedback ({total})
                    </h2>

                    <div className="mt-6 space-y-2.5 rounded-2xl border bg-card p-5">
                        {[5, 4, 3, 2, 1].map((star) => {
                            const count = breakdown[star] || 0;
                            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                            return (
                                <div key={star} className="flex items-center gap-3 text-sm">
                                    <span className="flex w-10 items-center gap-1 font-mono text-xs">
                                        {star} <Star className="size-3 fill-warning text-warning" />
                                    </span>
                                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className="h-full rounded-full bg-warning transition-all"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                    <span className="w-8 text-right text-xs text-muted-foreground tabular-nums">
                                        {count}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    {!user && (
                        <div className="mt-4 rounded-2xl border bg-muted/50 p-4 text-sm text-muted-foreground">
                            Purchased this asset?{" "}
                            <Link
                                href={`/login?redirect=${encodeURIComponent(`/products/${productId}#reviews`)}`}
                                className="font-medium text-foreground underline underline-offset-4"
                            >
                                Log in
                            </Link>{" "}
                            to leave a verified review.
                        </div>
                    )}
                </div>

                {/* Review form & list */}
                <div className="space-y-6 lg:col-span-8">
                    {showForm && (
                        <form
                            onSubmit={handleSubmit}
                            className="rounded-2xl border bg-card p-6"
                        >
                            <h3 className="font-heading text-lg font-semibold">
                                {editingId ? "Edit your review" : "Write a verified review"}
                            </h3>

                            <div className="mt-4">
                                <label className="text-sm font-medium">Your rating</label>
                                <div className="mt-1.5">
                                    <StarPicker value={rating} onChange={setRating} />
                                </div>
                            </div>

                            <div className="mt-4">
                                <label htmlFor="review-comment" className="text-sm font-medium">
                                    Comment
                                </label>
                                <textarea
                                    id="review-comment"
                                    rows={3}
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="Share how this asset helped your project..."
                                    className="mt-1.5 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
                                    required
                                    minLength={5}
                                    maxLength={1000}
                                />
                            </div>

                            <div className="mt-4 flex items-center gap-2">
                                <Button type="submit" disabled={submitting}>
                                    {submitting && <Loader2 className="size-4 animate-spin" />}
                                    {editingId ? "Save Changes" : "Submit Review"}
                                </Button>
                                {editingId && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => {
                                            setEditingId(null);
                                            setComment("");
                                            setRating(5);
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                )}
                            </div>
                        </form>
                    )}

                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2].map((i) => (
                                <div key={i} className="h-28 animate-pulse rounded-2xl border bg-muted/60" />
                            ))}
                        </div>
                    ) : reviews.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card/60 px-6 py-12 text-center">
                            <MessageSquare className="size-8 text-muted-foreground" />
                            <h3 className="mt-3 font-heading text-lg font-semibold">
                                No reviews yet
                            </h3>
                            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                Be the first verified buyer to share feedback on this product.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {reviews.map((review) => {
                                const isOwner = user && user.id === review.buyerId;
                                return (
                                    <article
                                        key={review.id}
                                        className="rounded-2xl border bg-card p-5"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-center gap-3">
                                                <UserAvatar
                                                    user={{
                                                        name: review.buyerName,
                                                        image: review.buyerImage,
                                                    }}
                                                    size="sm"
                                                />
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className="text-sm font-semibold">
                                                            {review.buyerName}
                                                        </p>
                                                        <span className="rounded-full bg-success/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-success">
                                                            Verified Buyer
                                                        </span>
                                                    </div>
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

                                        {isOwner && (
                                            <div className="mt-4 flex items-center gap-2 border-t border-dashed pt-3">
                                                <button
                                                    type="button"
                                                    onClick={() => startEdit(review)}
                                                    className={buttonVariants({
                                                        variant: "ghost",
                                                        size: "sm",
                                                    })}
                                                >
                                                    <Pencil className="size-3.5" />
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(review.id)}
                                                    className={cn(
                                                        buttonVariants({
                                                            variant: "ghost",
                                                            size: "sm",
                                                        }),
                                                        "text-destructive hover:text-destructive"
                                                    )}
                                                >
                                                    <Trash2 className="size-3.5" />
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
