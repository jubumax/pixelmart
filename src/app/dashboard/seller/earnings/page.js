"use client";

import { useCallback, useEffect, useState } from "react";
import { DollarSign, Percent, ShoppingBag, Wallet } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import StatCard from "@/components/dashboard/StatCard";
import { authFetch } from "@/lib/authFetch";
import { formatDate, formatPrice } from "@/lib/format";

export default function SellerEarningsPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadEarnings = useCallback(async (page = 1) => {
        setLoading(true);
        try {
            const res = await authFetch(`/seller/earnings?page=${page}&limit=12`);
            setData(res);
        } catch (err) {
            toast.error(err.message || "Could not load earnings.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadEarnings(1);
    }, [loadEarnings]);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-28 animate-pulse rounded-2xl border bg-muted/60" />
                    ))}
                </div>
                <div className="h-64 animate-pulse rounded-2xl border bg-muted/60" />
            </div>
        );
    }

    const summary = data?.summary || {};
    const history = data?.history || [];
    const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0, limit: 12 };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="font-heading text-xl font-semibold">Earnings Summary</h2>
                <p className="text-sm text-muted-foreground">
                    PixelMart charges a flat 10% platform commission. You keep 90% of every verified paid order.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total Gross Sales"
                    value={formatPrice(summary.grossSales)}
                    icon={DollarSign}
                />
                <StatCard
                    label="Platform Commission (10%)"
                    value={formatPrice(summary.commission)}
                    icon={Percent}
                    tone="warning"
                />
                <StatCard
                    label="Estimated Net Earnings (90%)"
                    value={formatPrice(summary.netEarnings)}
                    icon={Wallet}
                    tone="success"
                />
                <StatCard
                    label="Items Sold"
                    value={summary.totalItemsSold ?? 0}
                    icon={ShoppingBag}
                    tone="secondary"
                />
            </div>

            {history.length === 0 ? (
                <EmptyState
                    icon={Wallet}
                    title="No earnings history yet"
                    description="Your verified paid order payouts and calculations will appear here."
                />
            ) : (
                <>
                    <div className="overflow-x-auto rounded-2xl border bg-card">
                        <table className="w-full min-w-[720px] text-left text-sm">
                            <thead className="border-b bg-muted/40 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3.5">Order ID</th>
                                    <th className="px-5 py-3.5">Date</th>
                                    <th className="px-5 py-3.5">Products</th>
                                    <th className="px-5 py-3.5">Gross</th>
                                    <th className="px-5 py-3.5">Commission</th>
                                    <th className="px-5 py-3.5 text-right">Net Earning</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dashed">
                                {history.map((row) => (
                                    <tr key={row.orderId}>
                                        <td className="px-5 py-4 font-mono font-semibold">
                                            {row.orderCode}
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {formatDate(row.purchasedAt)}
                                        </td>
                                        <td className="max-w-xs truncate px-5 py-4">
                                            {row.products?.join(", ")}
                                        </td>
                                        <td className="px-5 py-4 tabular-nums">
                                            {formatPrice(row.grossSale)}
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground tabular-nums">
                                            −{formatPrice(row.commission)}
                                        </td>
                                        <td className="px-5 py-4 text-right font-semibold text-success tabular-nums">
                                            {formatPrice(row.netEarning)}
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
                        onPageChange={loadEarnings}
                    />
                </>
            )}
        </div>
    );
}
