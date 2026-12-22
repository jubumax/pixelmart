"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import {
    CheckCircle2,
    Clock,
    DollarSign,
    Package,
    PlusCircle,
    ShoppingBag,
    Star,
    XCircle,
} from "lucide-react";
import { toast } from "sonner";
import FileStamp from "@/components/common/FileStamp";
import StatCard from "@/components/dashboard/StatCard";
import { buttonVariants } from "@/components/ui/button";
import { authFetch } from "@/lib/authFetch";
import { formatPrice } from "@/lib/format";

export default function SellerOverviewPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        authFetch("/dashboard/seller")
            .then(setData)
            .catch((err) => toast.error(err.message || "Could not load seller stats."))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-28 animate-pulse rounded-2xl border bg-muted/60" />
                    ))}
                </div>
                <div className="h-80 animate-pulse rounded-2xl border bg-muted/60" />
            </div>
        );
    }

    const s = data?.stats || {};

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="font-heading text-xl font-semibold">Creator Overview</h2>
                    <p className="text-sm text-muted-foreground">
                        Live performance across your digital catalog and verified paid orders.
                    </p>
                </div>
                <Link
                    href="/dashboard/seller/products/add"
                    className={buttonVariants()}
                >
                    <PlusCircle className="size-4" />
                    Add New Product
                </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total Products"
                    value={s.totalProducts ?? 0}
                    hint={`${s.approvedProducts ?? 0} live on marketplace`}
                    icon={Package}
                />
                <StatCard
                    label="Approved"
                    value={s.approvedProducts ?? 0}
                    hint="Published & visible"
                    icon={CheckCircle2}
                    tone="success"
                />
                <StatCard
                    label="Pending Review"
                    value={s.pendingProducts ?? 0}
                    hint="Awaiting admin approval"
                    icon={Clock}
                    tone="warning"
                />
                <StatCard
                    label="Rejected"
                    value={s.rejectedProducts ?? 0}
                    hint="Check feedback to resubmit"
                    icon={XCircle}
                    tone="primary"
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                    label="Total Sales"
                    value={s.totalSales ?? 0}
                    hint="Verified units sold"
                    icon={ShoppingBag}
                    tone="secondary"
                />
                <StatCard
                    label="Estimated Earnings (90%)"
                    value={formatPrice(s.estimatedEarnings)}
                    hint={`From ${formatPrice(s.grossSales)} gross sales`}
                    icon={DollarSign}
                    tone="success"
                />
                <StatCard
                    label="Average Rating"
                    value={s.averageRating ? `${s.averageRating.toFixed(1)} / 5` : "—"}
                    hint="Across approved listings"
                    icon={Star}
                    tone="warning"
                />
            </div>

            <div className="grid gap-6 xl:grid-cols-12">
                <section className="rounded-2xl border bg-card p-6 xl:col-span-7">
                    <h3 className="font-heading text-lg font-semibold">
                        Monthly Sales & Earnings
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        Last 6 months of verified paid orders
                    </p>

                    <div className="mt-5 h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data?.monthlyStats || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                                <XAxis
                                    dataKey="month"
                                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                                />
                                <YAxis
                                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        background: "var(--card)",
                                        border: "1px solid var(--border)",
                                        borderRadius: "12px",
                                        fontSize: "12px",
                                    }}
                                />
                                <Legend wrapperStyle={{ fontSize: "12px" }} />
                                <Bar
                                    dataKey="earnings"
                                    name="Net Earnings ($)"
                                    fill="var(--chart-2)"
                                    radius={[6, 6, 0, 0]}
                                />
                                <Bar
                                    dataKey="gross"
                                    name="Gross Sales ($)"
                                    fill="var(--chart-1)"
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </section>

                <section className="rounded-2xl border bg-card p-6 xl:col-span-5">
                    <div className="flex items-center justify-between">
                        <h3 className="font-heading text-lg font-semibold">
                            Best-Selling Products
                        </h3>
                        <Link
                            href="/dashboard/seller/products"
                            className="text-xs font-medium text-primary-ink hover:underline"
                        >
                            Manage
                        </Link>
                    </div>

                    {!data?.bestSellingProducts?.length ? (
                        <div className="mt-6 rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">
                            No approved products yet.
                        </div>
                    ) : (
                        <div className="mt-4 space-y-3">
                            {data.bestSellingProducts.map((product) => (
                                <Link
                                    key={product.id}
                                    href={`/products/${product.id}`}
                                    className="flex items-center gap-3 rounded-xl border bg-background p-3 transition-colors hover:border-foreground/40"
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={product.thumbnail}
                                        alt={product.name}
                                        className="size-12 shrink-0 rounded-lg bg-muted object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">{product.name}</p>
                                        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                                            <FileStamp type={product.fileType} />
                                            <span>{product.totalSales} sales</span>
                                        </div>
                                    </div>
                                    <span className="font-semibold tabular-nums">
                                        {formatPrice(product.price)}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
