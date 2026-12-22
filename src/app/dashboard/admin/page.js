"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import {
    Clock,
    DollarSign,
    Package,
    ShoppingBag,
    Store,
    UserCheck,
    Users,
} from "lucide-react";
import { toast } from "sonner";
import StatCard from "@/components/dashboard/StatCard";
import { buttonVariants } from "@/components/ui/button";
import { authFetch } from "@/lib/authFetch";
import { formatPrice } from "@/lib/format";

const CHART_COLORS = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
];

export default function AdminOverviewPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        authFetch("/dashboard/admin")
            .then(setData)
            .catch((err) => toast.error(err.message || "Could not load admin metrics."))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[1, 2, 3, 4, 5, 6, 7].map((i) => (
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
                    <h2 className="font-heading text-xl font-semibold">Platform Overview</h2>
                    <p className="text-sm text-muted-foreground">
                        Real-time marketplace metrics calculated via MongoDB Aggregation Pipelines.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Link
                        href="/dashboard/admin/products"
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                        Pending Products ({s.pendingApprovals ?? 0})
                    </Link>
                    <Link
                        href="/dashboard/admin/sellers"
                        className={buttonVariants({ size: "sm" })}
                    >
                        Seller Applications ({s.pendingApplications ?? 0})
                    </Link>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total Users"
                    value={s.totalUsers ?? 0}
                    hint={`${s.totalBuyers ?? 0} buyers • ${s.totalSellers ?? 0} sellers`}
                    icon={Users}
                />
                <StatCard
                    label="Total Sellers"
                    value={s.totalSellers ?? 0}
                    hint="Approved creators"
                    icon={Store}
                    tone="secondary"
                />
                <StatCard
                    label="Total Buyers"
                    value={s.totalBuyers ?? 0}
                    hint="Active customer accounts"
                    icon={UserCheck}
                    tone="success"
                />
                <StatCard
                    label="Total Products"
                    value={s.totalProducts ?? 0}
                    hint={`${s.approvedProducts ?? 0} live`}
                    icon={Package}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                    label="Pending Approvals"
                    value={s.pendingApprovals ?? 0}
                    hint="Products awaiting review"
                    icon={Clock}
                    tone="warning"
                />
                <StatCard
                    label="Total Orders"
                    value={s.totalOrders ?? 0}
                    hint={`${s.paidOrders ?? 0} verified paid`}
                    icon={ShoppingBag}
                    tone="primary"
                />
                <StatCard
                    label="Verified Gross Revenue"
                    value={formatPrice(s.verifiedGrossRevenue)}
                    hint={`Platform commission (10%): ${formatPrice(s.platformCommission)}`}
                    icon={DollarSign}
                    tone="success"
                />
            </div>

            <div className="grid gap-6 xl:grid-cols-12">
                {/* Monthly Sales & Revenue */}
                <section className="rounded-2xl border bg-card p-6 xl:col-span-7">
                    <h3 className="font-heading text-lg font-semibold">
                        Monthly Sales & Revenue
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        Verified paid revenue over the last 6 months
                    </p>
                    <div className="mt-5 h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data?.monthlyRevenue || []}>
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
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    name="Revenue ($)"
                                    stroke="var(--chart-1)"
                                    fill="var(--chart-1)"
                                    fillOpacity={0.18}
                                    strokeWidth={2}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="orders"
                                    name="Orders"
                                    stroke="var(--chart-2)"
                                    fill="var(--chart-2)"
                                    fillOpacity={0.15}
                                    strokeWidth={2}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </section>

                {/* Category Distribution */}
                <section className="rounded-2xl border bg-card p-6 xl:col-span-5">
                    <h3 className="font-heading text-lg font-semibold">
                        Category Distribution
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        Active products grouped by category
                    </p>
                    <div className="mt-5 h-72 w-full">
                        {!data?.categoryDistribution?.length ? (
                            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                                No category data yet
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data.categoryDistribution}
                                        dataKey="count"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={56}
                                        outerRadius={92}
                                        paddingAngle={2}
                                    >
                                        {data.categoryDistribution.map((entry, idx) => (
                                            <Cell
                                                key={entry.category}
                                                fill={CHART_COLORS[idx % CHART_COLORS.length]}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            background: "var(--card)",
                                            border: "1px solid var(--border)",
                                            borderRadius: "12px",
                                            fontSize: "12px",
                                        }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </section>
            </div>

            {/* Monthly User Registrations */}
            <section className="rounded-2xl border bg-card p-6">
                <h3 className="font-heading text-lg font-semibold">
                    User Registrations
                </h3>
                <p className="text-xs text-muted-foreground">
                    New accounts created per month (last 6 months)
                </p>
                <div className="mt-5 h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data?.monthlyRegistrations || []}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                            <XAxis
                                dataKey="month"
                                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                            />
                            <YAxis
                                allowDecimals={false}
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
                            <Bar
                                dataKey="users"
                                name="New Users"
                                fill="var(--chart-2)"
                                radius={[6, 6, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </section>
        </div>
    );
}
