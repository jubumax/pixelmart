"use client";

import Loader from "@/components/common/Loader";
import { useCallback, useState } from "react";
import {
    Archive,
    CheckCircle2,
    Eye,
    Loader2,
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
import { formatDate, formatFileSize, formatPrice } from "@/lib/format";
import { Select } from "@/components/ui/select";
import { Tip } from "@/components/ui/tooltip";

export default function AdminProductsPage() {
    const { confirm, confirmDialog } = useConfirm();
    const [statusFilter, setStatusFilter] = useState("");

    const [viewing, setViewing] = useState(null);
    const [viewLoading, setViewLoading] = useState(false);

    const openView = async (p) => {
        setViewing(p);
        setViewLoading(true);
        try {
            const res = await authFetch(`/admin/products/${p.id}`);
            setViewing(res.product);
        } catch (err) {
            toast.error(err.message || "Could not load product details.");
            setViewing(null);
        } finally {
            setViewLoading(false);
        }
    };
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

    const handleApprove = async (p) => {
        const archived = p.status === "archived";
        const rejected = p.status === "rejected";
        const ok = await confirm({
            title: archived
                ? "Restore & publish?"
                : rejected
                    ? "Approve rejected product?"
                    : "Approve product?",
            message: archived
                ? `"${p.name}" is archived. Restoring it will publish it to the store again.`
                : rejected
                    ? `"${p.name}" was rejected earlier. Approving it will publish it to the store.`
                    : `Approve "${p.name}"? It will go live on the store immediately.`,
            confirmLabel: archived ? "Restore & publish" : "Approve",
        });
        if (!ok) return;
        doAction(
            p.id,
            "/approve",
            "PATCH",
            undefined,
            archived ? "Product restored and published!" : "Product approved and published!"
        );
    };

    const handleArchive = async (p) => {
        const ok = await confirm({
            title: "Archive product?",
            message: `"${p.name}" will be hidden from the store. You can restore it later.`,
            confirmLabel: "Archive",
            destructive: true,
        });
        if (!ok) return;
        doAction(p.id, "/archive", "PATCH", undefined, "Product archived.");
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
                <Loader />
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
                                            {p.seller?.name || "—"}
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
                                                        onClick={() => openView(p)}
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
                                                            onClick={() => handleApprove(p)}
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
                                                            onClick={() => handleArchive(p)}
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
                maxWidth="max-w-2xl"
            >
                {viewLoading || !viewing ? (
                    <div className="flex justify-center py-10">
                        <Loader2 className="size-6 animate-spin text-muted-foreground" />
                    </div>
                ) : (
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
                        </div>

                        <div className="rounded-xl border bg-muted/40 p-4">
                            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                Uploaded by
                            </p>
                            <p className="mt-1 font-medium">{viewing.seller?.name || "—"}</p>
                            <p className="text-muted-foreground">{viewing.seller?.email || "—"}</p>
                        </div>

                        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Category</dt>
                                <dd className="mt-1">{viewing.categoryName || viewing.category}</dd>
                            </div>
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Price</dt>
                                <dd className="mt-1">{formatPrice(viewing.finalPrice ?? viewing.price)}</dd>
                            </div>
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">File</dt>
                                <dd className="mt-1">{viewing.fileType}{viewing.fileSize ? ` · ${formatFileSize(viewing.fileSize)}` : ""}</dd>
                            </div>
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Submitted</dt>
                                <dd className="mt-1">{formatDate(viewing.createdAt)}</dd>
                            </div>
                        </dl>

                        <p className="font-medium">{viewing.shortDescription}</p>
                        <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                            {viewing.description}
                        </p>

                        {viewing.tags?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                                {viewing.tags.map((tag) => (
                                    <span key={tag} className="rounded-full border bg-card px-2.5 py-0.5 text-xs">
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}

                        {viewing.previewImages?.length > 0 && (
                            <div className="grid grid-cols-3 gap-2">
                                {viewing.previewImages.map((src) => (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img key={src} src={src} alt="Preview" className="aspect-4/3 w-full rounded-lg bg-muted object-cover" />
                                ))}
                            </div>
                        )}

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
