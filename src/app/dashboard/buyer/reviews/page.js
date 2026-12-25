"use client";

import Loader from "@/components/common/Loader";
import { useCallback, useState } from "react";
import Link from "next/link";
import { Loader2, MessageSquare, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import Modal from "@/components/dashboard/Modal";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useConfirm } from "@/hooks/useConfirm";
import { authFetch } from "@/lib/authFetch";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function BuyerReviewsPage() {
    const { confirm, confirmDialog } = useConfirm();
    const [modalOpen, setModalOpen] = useState(false);
    const [activeProduct, setActiveProduct] = useState(null);
    const [editingReview, setEditingReview] = useState(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [saving, setSaving] = useState(false);

    const requestData = useCallback(() => {
        return authFetch("/reviews/mine");
    }, []);

    const { data, loading, reload: loadData } = useAsyncData(requestData, {
        onError: (err) => toast.error(err.message || "Could not load reviews."),
    });
    const reviews = data?.reviews || [];
    const eligible = data?.eligibleProducts || [];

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
        const ok = await confirm({
            title: "Delete review?",
            message: "Your review will be permanently removed and cannot be restored.",
            confirmLabel: "Delete review",
            destructive: true,
        });
        if (!ok) return;
        try {
            await authFetch(`/reviews/${id}`, { method: "DELETE" });
            toast.success("Review deleted.");
            await loadData();
        } catch (err) {
            toast.error(err.message || "Could not delete review.");
        }
    };

    if (loading) {
        return <Loader />;
    }

    return (
        <div className="space-y-8">
            {confirmDialog}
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
