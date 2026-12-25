"use client";

import Loader from "@/components/common/Loader";
import { useCallback, useState } from "react";
import { MessageSquare, Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import Modal from "@/components/dashboard/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAsyncData } from "@/hooks/useAsyncData";
import { authFetch } from "@/lib/authFetch";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Select } from "@/components/ui/select";
import { Tip } from "@/components/ui/tooltip";

export default function AdminReviewsPage() {
    const [search, setSearch] = useState("");
    const [ratingFilter, setRatingFilter] = useState("");

    const [removing, setRemoving] = useState(null);
    const [reason, setReason] = useState("");
    const [busy, setBusy] = useState(false);

    const requestReviews = useCallback((page = 1) => {
        const qs = new URLSearchParams({ page: String(page), limit: "12" });
        if (search.trim()) qs.set("search", search.trim());
        if (ratingFilter) qs.set("rating", ratingFilter);
        return authFetch(`/admin/reviews?${qs.toString()}`);
    }, [search, ratingFilter]);

    const { data, loading, reload: loadReviews } = useAsyncData(requestReviews, {
        onError: (err) => toast.error(err.message || "Could not load reviews."),
    });
    const reviews = data?.reviews || [];
    const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0, limit: 12 };

    const handleRemove = async (e) => {
        e.preventDefault();
        if (!removing) return;
        setBusy(true);
        try {
            await authFetch(`/admin/reviews/${removing.id}`, {
                method: "DELETE",
                body: { reason: reason.trim() },
            });
            toast.success("Review removed by moderation.");
            setRemoving(null);
            setReason("");
            await loadReviews(pagination.page);
        } catch (err) {
            toast.error(err.message || "Could not remove review.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="font-heading text-xl font-semibold">
                        Review Moderation
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Remove reviews that violate platform guidelines with a documented reason.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Reviewer, product, text..."
                            className="h-9 w-56 pl-9"
                        />
                    </div>
                    <Select
                        value={ratingFilter}
                        onChange={(e) => setRatingFilter(e.target.value)}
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
                <Loader />
            ) : reviews.length === 0 ? (
                <EmptyState
                    icon={MessageSquare}
                    title="No reviews found"
                    description="Customer reviews across all products will appear here."
                />
            ) : (
                <>
                    <div className="overflow-x-auto rounded-2xl border bg-card">
                        <table className="w-full min-w-[780px] text-left text-sm">
                            <thead className="border-b bg-muted/40 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3.5">Reviewer</th>
                                    <th className="px-5 py-3.5">Product</th>
                                    <th className="px-5 py-3.5">Rating</th>
                                    <th className="px-5 py-3.5">Comment</th>
                                    <th className="px-5 py-3.5">Date</th>
                                    <th className="px-5 py-3.5 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dashed">
                                {reviews.map((r) => (
                                    <tr key={r.id}>
                                        <td className="px-5 py-4 font-medium">{r.buyerName}</td>
                                        <td className="max-w-44 truncate px-5 py-4 text-muted-foreground">
                                            {r.productName || "—"}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-0.5">
                                                {Array.from({ length: 5 }).map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        className={cn(
                                                            "size-3.5",
                                                            i < r.rating
                                                                ? "fill-warning text-warning"
                                                                : "text-border"
                                                        )}
                                                    />
                                                ))}
                                            </div>
                                        </td>
                                        <td className="max-w-xs px-5 py-4 text-foreground/85">
                                            <Tip label={r.comment} wide className="block">
                                                <p className="line-clamp-2 cursor-help">
                                                    {r.comment}
                                                </p>
                                            </Tip>
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {formatDate(r.createdAt)}
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() => {
                                                    setRemoving(r);
                                                    setReason("");
                                                }}
                                            >
                                                <Trash2 className="size-3.5" />
                                                Remove
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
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

            <Modal
                open={Boolean(removing)}
                onClose={() => setRemoving(null)}
                title="Remove Review"
            >
                <form onSubmit={handleRemove} className="space-y-4">
                    {removing && (
                        <div className="rounded-xl border bg-muted/40 p-4 text-sm">
                            <p className="font-medium">
                                {removing.buyerName}{" "}
                                <span className="font-normal text-muted-foreground">
                                    on {removing.productName || "a product"} · {removing.rating}/5
                                </span>
                            </p>
                            <p className="mt-2 max-h-48 overflow-y-auto whitespace-pre-line break-words leading-relaxed text-foreground/85">
                                {removing.comment}
                            </p>
                        </div>
                    )}
                    <p className="text-sm text-muted-foreground">
                        Specify why this review violates PixelMart guidelines (minimum 5 characters).
                    </p>
                    <textarea
                        rows={4}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="e.g. Contains spam links or abusive language."
                        className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                        required
                        minLength={5}
                    />
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setRemoving(null)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" variant="destructive" disabled={busy}>
                            Confirm Remove
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
