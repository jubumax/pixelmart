"use client";

import { useCallback, useState } from "react";
import {
    Archive,
    CheckCircle2,
    Eye,
    Package,
    Trash2,
    XCircle,
} from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import FileStamp from "@/components/common/FileStamp";
import Pagination from "@/components/common/Pagination";
import Modal from "@/components/dashboard/Modal";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/hooks/useConfirm";
import { useAsyncData } from "@/hooks/useAsyncData";
import { authFetch } from "@/lib/authFetch";
import { formatDate, formatPrice } from "@/lib/format";
import { Select } from "@/components/ui/select";
import { Tip } from "@/components/ui/tooltip";

export default function AdminProductsPage() {
    const { confirm, confirmDialog } = useConfirm();
    const [statusFilter, setStatusFilter] = useState("");

    const [viewing, setViewing] = useState(null);
    const [rejecting, setRejecting] = useState(null);
    const [reason, setReason] = useState("");
    const [busyId, setBusyId] = useState(null);

    const requestProducts = useCallback((page = 1) => {
        const qs = new URLSearchParams({ page: String(page), limit: "12" });
        if (statusFilter) qs.set("status", statusFilter);
        return authFetch(`/admin/products?${qs.toString()}`);
    }, [statusFilter]);

    const { data, loading, reload: loadProducts } = useAsyncData(requestProducts, {
        onError: (err) => toast.error(err.message || "Could not load products."),
    });
    const products = data?.products || [];
    const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0, limit: 12 };

    const doAction = async (id, path, method = "PATCH", body, msg) => {
        setBusyId(id);
        try {
            await authFetch(`/admin/products/${id}${path}`, { method, body });
            toast.success(msg);
            await loadProducts(pagination.page);
        } catch (err) {
            toast.error(err.message || "Action failed.");
        } finally {
            setBusyId(null);
        }
    };

    const handleRejectSubmit = async (e) => {
        e.preventDefault();
        if (!rejecting) return;
        await doAction(
            rejecting.id,
            "/reject",
            "PATCH",
            { reason: reason.trim() },
            "Product rejected with feedback sent to seller."
        );
        setRejecting(null);
        setReason("");
    };

    return (
        <div className="space-y-5">

            {confirmDialog}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="font-heading text-xl font-semibold">
                        Product Moderation
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Review pending submissions, approve listings, or reject with a reason.
                    </p>
                </div>

                <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
                >
                    <option value="">All statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="archived">Archived</option>
                </Select>
            </div>

            {loading ? (
                <div className="h-64 animate-pulse rounded-2xl border bg-muted/60" />
            ) : products.length === 0 ? (
                <EmptyState
                    icon={Package}
                    title="No products found"
                    description="No listings match the selected status filter."
                />
            ) : (
                <>
                    <div className="overflow-x-auto rounded-2xl border bg-card">
                        <table className="w-full min-w-[880px] text-left text-sm">
                            <thead className="border-b bg-muted/40 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3.5">Product</th>
                                    <th className="px-5 py-3.5">Seller</th>
                                    <th className="px-5 py-3.5">Category</th>
                                    <th className="px-5 py-3.5">Price</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5">Submitted</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dashed">
                                {products.map((p) => (
                                    <tr key={p.id} className="hover:bg-muted/20">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={p.thumbnail}
                                                    alt={p.name}
                                                    className="size-11 shrink-0 rounded-lg bg-muted object-cover"
                                                />
                                                <span className="max-w-48 truncate font-medium">
                                                    {p.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {p.sellerName}
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {p.categoryName || p.category}
                                        </td>
                                        <td className="px-5 py-4 font-semibold tabular-nums">
                                            {formatPrice(p.finalPrice ?? p.price)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <StatusBadge status={p.status} />
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {formatDate(p.createdAt)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-1">
                                                <Tip label="View details">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        aria-label="View product"
                                                        onClick={() => setViewing(p)}
                                                    >
                                                        <Eye className="size-3.5" />
                                                    </Button>
                                                </Tip>

                                                {p.status !== "approved" && (
                                                    <Tip
                                                        label={
                                                            p.status === "archived"
                                                                ? "Restore & publish"
                                                                : p.status === "rejected"
                                                                    ? "Approve anyway"
                                                                    : "Approve"
                                                        }
                                                    >
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            aria-label="Approve product"
                                                            className="text-success"
                                                            disabled={busyId === p.id}
                                                            onClick={() =>
                                                                doAction(
                                                                    p.id,
                                                                    "/approve",
                                                                    "PATCH",
                                                                    undefined,
                                                                    p.status === "archived"
                                                                        ? "Product restored and published!"
                                                                        : "Product approved and published!"
                                                                )
                                                            }
                                                        >
                                                            <CheckCircle2 className="size-3.5" />
                                                        </Button>
                                                    </Tip>
                                                )}

                                                {(p.status === "pending" || p.status === "approved") && (
                                                    <Tip label="Reject">
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            aria-label="Reject product"
                                                            className="text-warning"
                                                            disabled={busyId === p.id}
                                                            onClick={() => {
                                                                setRejecting(p);
                                                                setReason("");
                                                            }}
                                                        >
                                                            <XCircle className="size-3.5" />
                                                        </Button>
                                                    </Tip>
                                                )}

                                                {p.status !== "archived" && (
                                                    <Tip label="Archive (hide from store)">
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            aria-label="Archive product"
                                                            disabled={busyId === p.id}
                                                            onClick={() =>
                                                                doAction(
                                                                    p.id,
                                                                    "/archive",
                                                                    "PATCH",
                                                                    undefined,
                                                                    "Product archived."
                                                                )
                                                            }
                                                        >
                                                            <Archive className="size-3.5" />
                                                        </Button>
                                                    </Tip>
                                                )}

                                                <Tip label="Delete permanently">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        aria-label="Delete product"
                                                        className="text-destructive"
                                                        disabled={busyId === p.id}
                                                        onClick={async () => {
                                                            if (
                                                                await confirm({
                                                                    title: "Delete product?",
                                                                    message: `Permanently delete "${p.name}"? This can't be undone.`,
                                                                    confirmLabel: "Delete",
                                                                    destructive: true,
                                                                })
                                                            ) {
                                                                doAction(p.id, "", "DELETE", undefined, "Product deleted.");
                                                            }
                                                        }}
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                </Tip>
                                            </div>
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
                        onPageChange={loadProducts}
                    />
                </>
            )}

            <Modal
                open={Boolean(viewing)}
                onClose={() => setViewing(null)}
                title={viewing?.name || "Product Details"}
                maxWidth="max-w-xl"
            >
                {viewing && (
                    <div className="space-y-4 text-sm">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={viewing.thumbnail}
                            alt={viewing.name}
                            className="aspect-[16/10] w-full rounded-xl bg-muted object-cover"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={viewing.status} />
                            <FileStamp type={viewing.fileType} />
                            <span className="text-muted-foreground">
                                by {viewing.sellerName}
                            </span>
                        </div>
                        <p className="text-foreground/85">{viewing.shortDescription}</p>
                        {viewing.rejectionReason && (
                            <p className="rounded-lg bg-destructive/10 p-3 text-xs text-destructive">
                                Rejection reason: {viewing.rejectionReason}
                            </p>
                        )}
                    </div>
                )}
            </Modal>

            <Modal
                open={Boolean(rejecting)}
                onClose={() => setRejecting(null)}
                title={`Reject "${rejecting?.name || ""}"`}
            >
                <form onSubmit={handleRejectSubmit} className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                        A clear rejection reason is required and will be displayed to the seller.
                    </p>
                    <textarea
                        rows={4}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="e.g. Preview images are low resolution or description is incomplete."
                        className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                        required
                        minLength={5}
                    />
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setRejecting(null)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" variant="destructive" disabled={Boolean(busyId)}>
                            Reject Product
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
