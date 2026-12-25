"use client";

import Loader from "@/components/common/Loader";
import { useCallback, useState } from "react";
import Link from "next/link";
import {
    AlertCircle,
    Archive,
    ExternalLink,
    Eye,
    Loader2,
    Package,
    Pencil,
    PlusCircle,
    RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import Modal from "@/components/dashboard/Modal";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useConfirm } from "@/hooks/useConfirm";
import { useAsyncData } from "@/hooks/useAsyncData";
import { authFetch } from "@/lib/authFetch";
import { formatDate, formatFileSize, formatPrice } from "@/lib/format";
import { Select } from "@/components/ui/select";
import { Tip } from "@/components/ui/tooltip";

export default function SellerMyProductsPage() {
    const { confirm, confirmDialog } = useConfirm();
    const [statusFilter, setStatusFilter] = useState("");

    const [editing, setEditing] = useState(null);
    const [viewing, setViewing] = useState(null);
    const [viewLoading, setViewLoading] = useState(false);
    const [editForm, setEditForm] = useState({
        name: "",
        shortDescription: "",
        description: "",
        price: "",
        discountPrice: "",
    });
    const [saving, setSaving] = useState(false);

    const requestProducts = useCallback((page = 1, status = statusFilter) => {
        const qs = new URLSearchParams({ page: String(page), limit: "10" });
        if (status) qs.set("status", status);
        return authFetch(`/seller/products?${qs.toString()}`);
    }, [statusFilter]);

    const { data, loading, reload: loadProducts } = useAsyncData(requestProducts, {
        onError: (err) => toast.error(err.message || "Could not load your products."),
    });
    const products = data?.products || [];
    const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0, limit: 10 };

    const openEdit = (p) => {
        setEditing(p);
        setEditForm({
            name: p.name || "",
            shortDescription: p.shortDescription || "",
            description: p.description || "",
            price: String(p.price ?? ""),
            discountPrice: p.discountPrice != null ? String(p.discountPrice) : "",
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        if (!editing) return;
        setSaving(true);
        try {
            await authFetch(`/seller/products/${editing.id}`, {
                method: "PATCH",
                body: {
                    name: editForm.name.trim(),
                    shortDescription: editForm.shortDescription.trim(),
                    description: editForm.description.trim(),
                    price: Math.round(Number(editForm.price) * 100) / 100,
                    discountPrice:
                        editForm.discountPrice.trim() !== ""
                            ? Math.round(Number(editForm.discountPrice) * 100) / 100
                            : null,
                },
            });
            toast.success("Product updated. Important edits return listings to Pending review.");
            setEditing(null);
            await loadProducts(pagination.page, statusFilter);
        } catch (err) {
            toast.error(err.message || "Could not update product.");
        } finally {
            setSaving(false);
        }
    };

    const handleArchive = async (product) => {
        if (
            !(await confirm({
                title: "Archive product?",
                message: `Archive "${product.name}"? It will be hidden from Explore.`,
                confirmLabel: "Archive",
                destructive: true,
            }))
        ) {
            return;
        }

        try {
            await authFetch(`/seller/products/${product.id}`, { method: "DELETE" });
            toast.success("Product archived.");
            await loadProducts(pagination.page, statusFilter);
        } catch (err) {
            toast.error(err.message || "Could not archive product.");
        }
    };

    const handleRestore = async (product) => {
        const ok = await confirm({
            title: "Restore product?",
            message: `"${product.name}" will go back to Pending review and needs admin approval before it is visible in the store again.`,
            confirmLabel: "Restore",
        });
        if (!ok) return;

        try {
            await authFetch(`/seller/products/${product.id}/restore`, {
                method: "PATCH",
            });
            toast.success("Product restored. It is back in Pending review.");
            await loadProducts(pagination.page, statusFilter);
        } catch (err) {
            toast.error(err.message || "Could not restore product.");
        }
    };

    const openView = async (product) => {
        setViewing(product);
        setViewLoading(true);
        try {
            const res = await authFetch(`/seller/products/${product.id}`);
            setViewing(res.product);
        } catch (err) {
            toast.error(err.message || "Could not load product details.");
            setViewing(null);
        } finally {
            setViewLoading(false);
        }
    };

    return (
        <div className="space-y-5">

            {confirmDialog}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="font-heading text-xl font-semibold">My Products</h2>
                    <p className="text-sm text-muted-foreground">
                        Track approval status, sales, ratings, and rejection feedback.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <Select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
                    >
                        <option value="">All statuses</option>
                        <option value="approved">Approved</option>
                        <option value="pending">Pending</option>
                        <option value="rejected">Rejected</option>
                        <option value="archived">Archived</option>
                    </Select>

                    <Link
                        href="/dashboard/seller/products/add"
                        className={buttonVariants({ size: "sm" })}
                    >
                        <PlusCircle className="size-4" />
                        Add Product
                    </Link>
                </div>
            </div>

            {loading ? (
                <Loader />
            ) : products.length === 0 ? (
                <EmptyState
                    icon={Package}
                    title="No products found"
                    description="Submit your first digital product to start earning on PixelMart."
                    action={
                        <Link
                            href="/dashboard/seller/products/add"
                            className={buttonVariants()}
                        >
                            Add Product
                        </Link>
                    }
                />
            ) : (
                <>
                    <div className="overflow-x-auto rounded-2xl border bg-card">
                        <table className="w-full min-w-[820px] text-left text-sm">
                            <thead className="border-b bg-muted/40 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3.5">Product</th>
                                    <th className="px-5 py-3.5">Category</th>
                                    <th className="px-5 py-3.5">Price</th>
                                    <th className="px-5 py-3.5">Sales</th>
                                    <th className="px-5 py-3.5">Rating</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5">Created</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dashed">
                                {products.map((p) => (
                                    <tr key={p.id} className="align-top hover:bg-muted/20">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={p.thumbnail}
                                                    alt={p.name}
                                                    className="size-11 shrink-0 rounded-lg bg-muted object-cover"
                                                />
                                                <div className="min-w-0">
                                                    <p className="max-w-52 truncate font-medium">
                                                        {p.name}
                                                    </p>
                                                    {p.status === "rejected" && p.rejectionReason && (
                                                        <p className="mt-1 inline-flex items-start gap-1 text-xs text-destructive">
                                                            <AlertCircle className="mt-0.5 size-3 shrink-0" />
                                                            <span>Reason: {p.rejectionReason}</span>
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {p.categoryName || p.category}
                                        </td>
                                        <td className="px-5 py-4 font-semibold tabular-nums">
                                            {formatPrice(p.finalPrice ?? p.price)}
                                        </td>
                                        <td className="px-5 py-4 tabular-nums">
                                            {p.totalSales ?? 0}
                                        </td>
                                        <td className="px-5 py-4 tabular-nums">
                                            {p.averageRating ? p.averageRating.toFixed(1) : "—"}
                                        </td>
                                        <td className="px-5 py-4">
                                            <StatusBadge status={p.status} />
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {formatDate(p.createdAt)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-1.5">

                                                <Tip label="View details">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        aria-label="View product details"
                                                        onClick={() => openView(p)}
                                                    >
                                                        <Eye className="size-3.5" />
                                                    </Button>
                                                </Tip>

                                                {p.status === "approved" && (
                                                    <Tip label="View live listing">
                                                        <Link
                                                            href={`/products/${p.id}`}
                                                            aria-label="View live listing"
                                                            className={buttonVariants({
                                                                variant: "ghost",
                                                                size: "sm",
                                                            })}
                                                        >
                                                            <ExternalLink className="size-3.5" />
                                                        </Link>
                                                    </Tip>
                                                )}

                                                {p.status !== "archived" && (
                                                    <Tip label="Edit product">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            aria-label="Edit product"
                                                            onClick={() => openEdit(p)}
                                                        >
                                                            <Pencil className="size-3.5" />
                                                        </Button>
                                                    </Tip>
                                                )}

                                                {p.status !== "archived" && (
                                                    <Tip label="Archive (hide from store)">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            aria-label="Archive product"
                                                            className="text-destructive hover:text-destructive"
                                                            onClick={() => handleArchive(p)}
                                                        >
                                                            <Archive className="size-3.5" />
                                                        </Button>
                                                    </Tip>
                                                )}

                                                {p.status === "archived" && p.archivedBy !== "admin" && (
                                                    <Tip label="Restore (needs re-approval)">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            aria-label="Restore product"
                                                            className="text-success hover:text-success"
                                                            onClick={() => handleRestore(p)}
                                                        >
                                                            <RotateCcw className="size-3.5" />
                                                        </Button>
                                                    </Tip>
                                                )}

                                                {p.status === "archived" && p.archivedBy === "admin" && (
                                                    <span className="px-2 text-xs text-muted-foreground">
                                                        Archived by admin
                                                    </span>
                                                )}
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
                        onPageChange={(page) => loadProducts(page, statusFilter)}
                    />
                </>
            )}

            <Modal
                open={Boolean(editing)}
                onClose={() => setEditing(null)}
                title="Update Product"
                maxWidth="max-w-xl"
            >
                <form onSubmit={handleUpdate} className="space-y-4">
                    <div>
                        <Label htmlFor="edit-name">Product Name</Label>
                        <Input
                            id="edit-name"
                            value={editForm.name}
                            onChange={(e) =>
                                setEditForm({ ...editForm, name: e.target.value })
                            }
                            className="mt-1.5"
                            required
                        />
                    </div>

                    <div>
                        <Label htmlFor="edit-short">Short Description</Label>
                        <Input
                            id="edit-short"
                            value={editForm.shortDescription}
                            onChange={(e) =>
                                setEditForm({
                                    ...editForm,
                                    shortDescription: e.target.value,
                                })
                            }
                            className="mt-1.5"
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="edit-desc">Full Description</Label>
                        <textarea
                            id="edit-desc"
                            rows={4}
                            value={editForm.description}
                            onChange={(e) =>
                                setEditForm({ ...editForm, description: e.target.value })
                            }
                            className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="edit-price">Regular Price ($)</Label>
                            <Input
                                id="edit-price"
                                type="number"
                                step="0.01"
                                min="1"
                                value={editForm.price}
                                onChange={(e) =>
                                    setEditForm({ ...editForm, price: e.target.value })
                                }
                                className="mt-1.5"
                                required
                            />
                        </div>

                        <div>
                            <Label htmlFor="edit-discount">Discount Price ($)</Label>
                            <Input
                                id="edit-discount"
                                type="number"
                                step="0.01"
                                min="1"
                                value={editForm.discountPrice}
                                onChange={(e) =>
                                    setEditForm({
                                        ...editForm,
                                        discountPrice: e.target.value,
                                    })
                                }
                                className="mt-1.5"
                            />
                        </div>
                    </div>

                    <p className="text-xs text-muted-foreground">
                        Updating key product details returns the listing to Pending status for re-approval.
                    </p>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setEditing(null)}
                        >
                            Cancel
                        </Button>

                        <Button type="submit" disabled={saving}>
                            {saving && <Loader2 className="size-4 animate-spin" />}
                            Save Changes
                        </Button>
                    </div>
                </form>
            </Modal>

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
                    <div className="space-y-5 text-sm">
                        <div className="flex items-start gap-4">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={viewing.thumbnail}
                                alt={viewing.name}
                                className="size-24 shrink-0 rounded-xl bg-muted object-cover"
                            />
                            <div className="min-w-0 space-y-2">
                                <StatusBadge status={viewing.status} />
                                <p className="text-muted-foreground">
                                    {viewing.categoryName || viewing.category}
                                </p>

                                <p className="text-lg font-semibold tabular-nums">
                                    {formatPrice(viewing.finalPrice ?? viewing.price)}
                                    {viewing.discountPrice != null && (
                                        <span className="ml-2 text-sm font-normal text-muted-foreground line-through">
                                            {formatPrice(viewing.price)}
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>

                        {viewing.status === "rejected" && viewing.rejectionReason && (
                            <p className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-destructive">
                                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                                <span>Rejected: {viewing.rejectionReason}</span>
                            </p>
                        )}

                        <div>
                            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                Short Description
                            </p>

                            <p className="mt-1">{viewing.shortDescription}</p>
                        </div>

                        <div>
                            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                Full Description
                            </p>

                            <p className="mt-1 whitespace-pre-line leading-relaxed text-muted-foreground">
                                {viewing.description}
                            </p>
                        </div>

                        <dl className="grid gap-4 rounded-xl border bg-muted/40 p-4 sm:grid-cols-3">
                            <div>
                                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                    File Type
                                </dt>

                                <dd className="mt-1 font-medium">{viewing.fileType}</dd>
                            </div>

                            <div>
                                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                    File Size
                                </dt>

                                <dd className="mt-1 font-medium">
                                    {viewing.fileSize ? formatFileSize(viewing.fileSize) : "—"}
                                </dd>
                            </div>

                            <div>
                                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                    Created
                                </dt>

                                <dd className="mt-1 font-medium">{formatDate(viewing.createdAt)}</dd>
                            </div>
                        </dl>

                        {viewing.tags?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                                {viewing.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="rounded-full border bg-card px-2.5 py-0.5 text-xs"
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}

                        {viewing.previewImages?.length > 0 && (
                            <div className="grid grid-cols-3 gap-2">
                                {viewing.previewImages.map((src) => (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        key={src}
                                        src={src}
                                        alt="Preview"
                                        className="aspect-4/3 w-full rounded-lg bg-muted object-cover"
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </Modal>

        </div>
    );
}
