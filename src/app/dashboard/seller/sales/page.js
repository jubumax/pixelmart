"use client";

import { useCallback, useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import { authFetch } from "@/lib/authFetch";
import { formatDate, formatPrice } from "@/lib/format";

export default function SellerSalesPage() {
    const [sales, setSales] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: 12 });
    const [loading, setLoading] = useState(true);

    const loadSales = useCallback(async (page = 1) => {
        setLoading(true);
        try {
            const data = await authFetch(`/seller/sales?page=${page}&limit=12`);
            setSales(data.sales || []);
            setPagination(data.pagination || { page: 1, totalPages: 1, total: 0, limit: 12 });
        } catch (err) {
            toast.error(err.message || "Could not load sales.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSales(1);
    }, [loadSales]);

    return (
        <div className="space-y-5">
            <div>
                <h2 className="font-heading text-xl font-semibold">Sales Ledger</h2>
                <p className="text-sm text-muted-foreground">
                    Verified paid order items for your products. Commission is 10% per sale.
                </p>
            </div>

            {loading ? (
                <div className="h-64 animate-pulse rounded-2xl border bg-muted/60" />
            ) : sales.length === 0 ? (
                <EmptyState
                    icon={TrendingUp}
                    title="No sales yet"
                    description="Once buyers purchase your approved products, every paid sale item will show up here."
                />
            ) : (
                <>
                    <div className="overflow-x-auto rounded-2xl border bg-card">
                        <table className="w-full min-w-[780px] text-left text-sm">
                            <thead className="border-b bg-muted/40 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3.5">Order ID</th>
                                    <th className="px-5 py-3.5">Product</th>
                                    <th className="px-5 py-3.5">Purchase Date</th>
                                    <th className="px-5 py-3.5">Qty</th>
                                    <th className="px-5 py-3.5">Gross Sale</th>
                                    <th className="px-5 py-3.5">Commission (10%)</th>
                                    <th className="px-5 py-3.5 text-right">Net Earnings (90%)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dashed">
                                {sales.map((item, idx) => (
                                    <tr key={`${item.orderId}-${item.productId}-${idx}`}>
                                        <td className="px-5 py-4 font-mono font-semibold">
                                            {item.orderCode}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={item.productThumbnail}
                                                    alt={item.productName}
                                                    className="size-10 shrink-0 rounded-lg bg-muted object-cover"
                                                />
                                                <span className="max-w-52 truncate font-medium">
                                                    {item.productName}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {formatDate(item.purchasedAt)}
                                        </td>
                                        <td className="px-5 py-4 tabular-nums">{item.quantity}</td>
                                        <td className="px-5 py-4 tabular-nums">
                                            {formatPrice(item.grossSale)}
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground tabular-nums">
                                            −{formatPrice(item.commission)}
                                        </td>
                                        <td className="px-5 py-4 text-right font-semibold text-success tabular-nums">
                                            {formatPrice(item.netEarning)}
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
                        onPageChange={loadSales}
                    />
                </>
            )}
        </div>
    );
}
