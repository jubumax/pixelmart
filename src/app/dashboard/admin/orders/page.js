"use client";

import Loader from "@/components/common/Loader";
import { useCallback, useState } from "react";
import { ExternalLink, Eye, Search, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import Modal from "@/components/dashboard/Modal";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAsyncData } from "@/hooks/useAsyncData";
import { authFetch } from "@/lib/authFetch";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";
import { Select } from "@/components/ui/select";

export default function AdminOrdersPage() {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [selected, setSelected] = useState(null);

    const requestOrders = useCallback((page = 1) => {
        const qs = new URLSearchParams({ page: String(page), limit: "12" });
        if (search.trim()) qs.set("search", search.trim());
        if (statusFilter) qs.set("status", statusFilter);
        return authFetch(`/admin/orders?${qs.toString()}`);
    }, [search, statusFilter]);

    const { data, loading, reload: loadOrders } = useAsyncData(requestOrders, {
        onError: (err) => toast.error(err.message || "Could not load orders."),
    });
    const orders = data?.orders || [];
    const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0, limit: 12 };

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="font-heading text-xl font-semibold">Order Management</h2>
                    <p className="text-sm text-muted-foreground">
                        Monitor marketplace orders. Unverified orders can never be manually marked as paid.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Order ID or buyer email..."
                            className="h-9 w-56 pl-9"
                        />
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
            </div>

            {loading ? (
                <Loader />
            ) : orders.length === 0 ? (
                <EmptyState
                    icon={ShoppingBag}
                    title="No orders found"
                    description="No orders match your current search or filter."
                />
            ) : (
                <>
                    <div className="overflow-x-auto rounded-2xl border bg-card">
                        <table className="w-full min-w-[820px] text-left text-sm">
                            <thead className="border-b bg-muted/40 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3.5">Order ID</th>
                                    <th className="px-5 py-3.5">Buyer</th>
                                    <th className="px-5 py-3.5">Items</th>
                                    <th className="px-5 py-3.5">Total</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5">Date</th>
                                    <th className="px-5 py-3.5 text-right">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dashed">
                                {orders.map((order) => (
                                    <tr key={order.id} className="hover:bg-muted/20">
                                        <td className="px-5 py-4 font-mono font-semibold">
                                            {order.orderCode}
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="font-medium">{order.buyerName}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {order.buyerEmail}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {order.items?.length || 0}
                                        </td>
                                        <td className="px-5 py-4 font-semibold tabular-nums">
                                            {formatPrice(order.total)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <StatusBadge status={order.status} />
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {formatDate(order.createdAt)}
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => setSelected(order)}
                                            >
                                                <Eye className="size-3.5" />
                                                View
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
                        onPageChange={loadOrders}
                    />
                </>
            )}

            <Modal
                open={Boolean(selected)}
                onClose={() => setSelected(null)}
                title={`Order ${selected?.orderCode || ""}`}
                maxWidth="max-w-2xl"
            >
                {selected && (
                    <div className="space-y-4 text-sm">
                        <dl className="grid grid-cols-2 gap-3 rounded-xl bg-muted/40 p-4 sm:grid-cols-3">
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Buyer
                                </dt>
                                <dd className="mt-1 font-medium">{selected.buyerName}</dd>
                            </div>
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Status
                                </dt>
                                <dd className="mt-1">
                                    <StatusBadge status={selected.status} />
                                </dd>
                            </div>
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Created
                                </dt>
                                <dd className="mt-1">{formatDateTime(selected.createdAt)}</dd>
                            </div>
                        </dl>

                        <div className="divide-y divide-dashed rounded-xl border p-4">
                            {selected.items?.map((item) => (
                                <div
                                    key={item.productId}
                                    className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
                                >
                                    <div>
                                        <p>
                                            <Link
                                                href={`/products/${item.productId}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title="Open product page"
                                                className="group inline-flex items-center gap-1.5 font-medium transition-colors hover:text-primary-ink"
                                            >
                                                <span className="underline-offset-4">{item.name}</span>
                                                <ExternalLink className="size-3.5 text-muted-foreground transition-colors group-hover:text-primary-ink" />
                                            </Link>
                                        </p>

                                        <p className="text-xs text-muted-foreground">
                                            Seller: {item.sellerName} • Fee:{" "}
                                            {formatPrice(item.commission)} • Net:{" "}
                                            {formatPrice(item.sellerEarning)}
                                        </p>
                                    </div>

                                    <span className="font-semibold tabular-nums">
                                        {formatPrice(item.price)}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <dl className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2">
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Payment Status
                                </dt>
                                <dd className="mt-1 capitalize">{selected.payment?.status || "—"}</dd>
                            </div>
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Gateway
                                </dt>
                                <dd className="mt-1 capitalize">{selected.payment?.gateway || "—"}</dd>
                            </div>
                            <div className="sm:col-span-2">
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Transaction ID
                                </dt>
                                <dd className="mt-1 break-all font-mono text-xs">
                                    {selected.payment?.transactionId || "—"}
                                </dd>
                            </div>
                        </dl>

                        <div className="flex justify-between border-t border-dashed pt-3 text-base font-semibold">
                            {(() => {
                                const couponAmount = selected.coupon?.discountAmount ?? 0;
                                const otherDiscount = Math.max(
                                    (selected.discount ?? 0) - couponAmount,
                                    0
                                );
                                return (
                                    <div className="space-y-2 border-t border-dashed pt-3 text-sm">
                                        {selected.discount > 0 && (
                                            <div className="flex justify-between text-muted-foreground">
                                                <span>Subtotal</span>
                                                <span className="tabular-nums">
                                                    {formatPrice(selected.subtotal)}
                                                </span>
                                            </div>
                                        )}
                                        {otherDiscount > 0.005 && (
                                            <div className="flex justify-between text-muted-foreground">
                                                <span>Product discounts</span>
                                                <span className="tabular-nums text-success">
                                                    −{formatPrice(otherDiscount)}
                                                </span>
                                            </div>
                                        )}
                                        {selected.coupon && (
                                            <div className="flex justify-between text-muted-foreground">
                                                <span>
                                                    Coupon{" "}
                                                    <span className="font-mono font-medium text-foreground">
                                                        {selected.coupon.code}
                                                    </span>{" "}
                                                    (
                                                    {selected.coupon.discountType === "percent"
                                                        ? `${selected.coupon.discountValue}% off`
                                                        : `${formatPrice(selected.coupon.discountValue)} off`}
                                                    )
                                                </span>
                                                <span className="tabular-nums text-success">
                                                    −{formatPrice(couponAmount)}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-base font-semibold">
                                            <span>Total</span>
                                            <span className="font-heading text-xl tabular-nums">
                                                {formatPrice(selected.total)}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
