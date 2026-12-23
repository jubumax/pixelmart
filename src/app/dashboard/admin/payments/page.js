"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard, Search } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Input } from "@/components/ui/input";
import { authFetch } from "@/lib/authFetch";
import { formatDateTime, formatPrice } from "@/lib/format";
import { Select } from "@/components/ui/select";

export default function AdminPaymentsPage() {
    const [payments, setPayments] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: 12 });
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [loading, setLoading] = useState(true);

    const loadPayments = useCallback(async (page = 1) => {
        setLoading(true);
        try {
            const qs = new URLSearchParams({ page: String(page), limit: "12" });
            if (search.trim()) qs.set("search", search.trim());
            if (statusFilter) qs.set("status", statusFilter);
            const data = await authFetch(`/admin/payments?${qs.toString()}`);
            setPayments(data.payments || []);
            setPagination(data.pagination || { page: 1, totalPages: 1, total: 0, limit: 12 });
        } catch (err) {
            toast.error(err.message || "Could not load payments.");
        } finally {
            setLoading(false);
        }
    }, [search, statusFilter]);

    useEffect(() => {
        loadPayments(1);
    }, [loadPayments]);

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="font-heading text-xl font-semibold">
                        Payment Audit Log
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Stripe transaction references and validation statuses. Sensitive card data is never stored.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Transaction or Order ID..."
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
                        <option value="unpaid">Unpaid</option>
                        <option value="failed">Failed</option>
                        <option value="cancelled">Cancelled</option>
                    </Select>
                </div>
            </div>

            {loading ? (
                <div className="h-64 animate-pulse rounded-2xl border bg-muted/60" />
            ) : payments.length === 0 ? (
                <EmptyState
                    icon={CreditCard}
                    title="No payment records found"
                    description="Transaction validation records will appear here."
                />
            ) : (
                <>
                    <div className="overflow-x-auto rounded-2xl border bg-card">
                        <table className="w-full min-w-[860px] text-left text-sm">
                            <thead className="border-b bg-muted/40 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3.5">Transaction ID</th>
                                    <th className="px-5 py-3.5">Order ID</th>
                                    <th className="px-5 py-3.5">Buyer</th>
                                    <th className="px-5 py-3.5">Gateway</th>
                                    <th className="px-5 py-3.5">Amount</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5">Validated At</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dashed">
                                {payments.map((pay) => (
                                    <tr key={pay.id}>
                                        <td className="max-w-44 truncate px-5 py-4 font-mono text-xs">
                                            {pay.transactionId || "—"}
                                        </td>
                                        <td className="px-5 py-4 font-mono font-semibold">
                                            {pay.orderCode}
                                        </td>
                                        <td className="px-5 py-4">
                                            <p className="font-medium">{pay.buyerName}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {pay.buyerEmail}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4 uppercase text-muted-foreground">
                                            {pay.gateway}
                                        </td>
                                        <td className="px-5 py-4 font-semibold tabular-nums">
                                            {formatPrice(pay.amount)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <StatusBadge status={pay.paymentStatus} />
                                        </td>
                                        <td className="px-5 py-4 text-xs text-muted-foreground">
                                            {formatDateTime(pay.validatedAt)}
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
                        onPageChange={loadPayments}
                    />
                </>
            )}
        </div>
    );
}
