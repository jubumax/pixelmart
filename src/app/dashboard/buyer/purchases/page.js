"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Download, Eye, Loader2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import FileStamp from "@/components/common/FileStamp";
import Pagination from "@/components/common/Pagination";
import Modal from "@/components/dashboard/Modal";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { authFetch } from "@/lib/authFetch";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";
import { Select } from "@/components/ui/select";

export default function BuyerPurchasesPage() {
    const [orders, setOrders] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: 10 });
    const [statusFilter, setStatusFilter] = useState("");
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [downloadingId, setDownloadingId] = useState(null);

    const loadOrders = useCallback(async (page = 1, status = statusFilter) => {
        setLoading(true);
        try {
            const qs = new URLSearchParams({ page: String(page), limit: "10" });
            if (status) qs.set("status", status);
            const data = await authFetch(`/orders/mine?${qs.toString()}`);
            setOrders(data.orders || []);
            setPagination(data.pagination || { page: 1, totalPages: 1, total: 0, limit: 10 });
        } catch (err) {
            toast.error(err.message || "Could not load purchases.");
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        loadOrders(1, statusFilter);
    }, [loadOrders, statusFilter]);

    const handleDownload = async (productId) => {
        setDownloadingId(productId);
        try {
            const res = await authFetch(`/downloads/${productId}`);
            if (res.download?.url) {
                window.open(res.download.url, "_blank", "noopener,noreferrer");
                toast.success("Secure download started.");
            }
        } catch (err) {
            toast.error(err.message || "Download failed.");
        } finally {
            setDownloadingId(null);
        }
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="font-heading text-xl font-semibold">Order History</h2>
                    <p className="text-sm text-muted-foreground">
                        View transaction details and download your purchased digital assets.
                    </p>
                </div>

                <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
                >
                    <option value="">All statuses</option>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                    <option value="cancelled">Cancelled</option>
                </Select>
            </div>

            {loading ? (
                <div className="h-64 animate-pulse rounded-2xl border bg-muted/60" />
            ) : orders.length === 0 ? (
                <EmptyState
                    icon={ShoppingBag}
                    title="No orders found"
                    description="When you purchase digital assets on PixelMart, they’ll appear here with instant download links."
                    action={
                        <Link href="/explore" className={buttonVariants()}>
                            Explore Products
                        </Link>
                    }
                />
            ) : (
                <>
                    <div className="overflow-x-auto rounded-2xl border bg-card">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="border-b bg-muted/40 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3.5">Order ID</th>
                                    <th className="px-5 py-3.5">Date</th>
                                    <th className="px-5 py-3.5">Products</th>
                                    <th className="px-5 py-3.5">Total</th>
                                    <th className="px-5 py-3.5">Payment</th>
                                    <th className="px-5 py-3.5">Order Status</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dashed">
                                {orders.map((order) => (
                                    <tr key={order.id} className="hover:bg-muted/20">
                                        <td className="px-5 py-4 font-mono font-semibold">
                                            {order.orderCode}
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {formatDate(order.createdAt)}
                                        </td>
                                        <td className="max-w-xs px-5 py-4">
                                            <p className="truncate font-medium">
                                                {order.items?.map((i) => i.name).join(", ")}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {order.items?.length || 0}{" "}
                                                {order.items?.length === 1 ? "item" : "items"}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4 font-semibold tabular-nums">
                                            {formatPrice(order.total)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <StatusBadge status={order.payment?.status} />
                                        </td>
                                        <td className="px-5 py-4">
                                            <StatusBadge status={order.status} />
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => setSelectedOrder(order)}
                                            >
                                                <Eye className="size-3.5" />
                                                Details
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
                        onPageChange={(p) => loadOrders(p, statusFilter)}
                    />
                </>
            )}

            <Modal
                open={Boolean(selectedOrder)}
                onClose={() => setSelectedOrder(null)}
                title={`Order ${selectedOrder?.orderCode || ""}`}
                maxWidth="max-w-2xl"
            >
                {selectedOrder && (
                    <div className="space-y-5 text-sm">
                        <dl className="grid grid-cols-2 gap-4 rounded-xl bg-muted/40 p-4 sm:grid-cols-3">
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Status
                                </dt>
                                <dd className="mt-1">
                                    <StatusBadge status={selectedOrder.status} />
                                </dd>
                            </div>
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Payment
                                </dt>
                                <dd className="mt-1">
                                    <StatusBadge status={selectedOrder.payment?.status} />
                                </dd>
                            </div>
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Ordered
                                </dt>
                                <dd className="mt-1 font-medium">
                                    {formatDateTime(selectedOrder.createdAt)}
                                </dd>
                            </div>
                            {selectedOrder.payment?.transactionId && (
                                <div className="col-span-2 sm:col-span-3">
                                    <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                        Transaction ID
                                    </dt>
                                    <dd className="mt-1 break-all font-mono text-xs">
                                        {selectedOrder.payment.transactionId}
                                    </dd>
                                </div>
                            )}
                        </dl>

                        <div className="space-y-3">
                            <h3 className="font-heading text-base font-semibold">
                                Purchased Assets
                            </h3>
                            {selectedOrder.items?.map((item) => (
                                <div
                                    key={item.productId}
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={item.thumbnail}
                                            alt={item.name}
                                            className="size-12 shrink-0 rounded-lg bg-muted object-cover"
                                        />
                                        <div className="min-w-0">
                                            <Link
                                                href={`/products/${item.productId}`}
                                                className="truncate font-medium hover:underline"
                                            >
                                                {item.name}
                                            </Link>
                                            <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                                                <span>by {item.sellerName}</span>
                                                <FileStamp type={item.fileType} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <span className="font-semibold tabular-nums">
                                            {formatPrice(item.price)}
                                        </span>
                                        {selectedOrder.status === "paid" && (
                                            <Button
                                                size="sm"
                                                disabled={downloadingId === item.productId}
                                                onClick={() => handleDownload(item.productId)}
                                            >
                                                {downloadingId === item.productId ? (
                                                    <Loader2 className="size-3.5 animate-spin" />
                                                ) : (
                                                    <Download className="size-3.5" />
                                                )}
                                                Download
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <dl className="space-y-2 border-t border-dashed pt-4">
                            <div className="flex justify-between text-muted-foreground">
                                <dt>Subtotal</dt>
                                <dd className="tabular-nums">{formatPrice(selectedOrder.subtotal)}</dd>
                            </div>
                            <div className="flex justify-between text-success">
                                <dt>
                                    Discount
                                    {selectedOrder.coupon?.code
                                        ? ` (incl. ${selectedOrder.coupon.code})`
                                        : ""}
                                </dt>
                                <dd className="tabular-nums">
                                    −{formatPrice(selectedOrder.discount)}
                                </dd>
                            </div>
                            <div className="flex justify-between text-base font-semibold">
                                <dt>Total</dt>
                                <dd className="font-heading text-xl tabular-nums">
                                    {formatPrice(selectedOrder.total)}
                                </dd>
                            </div>
                        </dl>
                    </div>
                )}
            </Modal>
        </div>
    );
}
