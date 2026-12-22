"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    DollarSign,
    Download,
    Loader2,
    MessageSquare,
    ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { authFetch } from "@/lib/authFetch";
import { formatDate, formatPrice } from "@/lib/format";

export default function BuyerOverviewPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [downloadingId, setDownloadingId] = useState(null);

    useEffect(() => {
        authFetch("/dashboard/buyer")
            .then(setData)
            .catch((err) => toast.error(err.message || "Could not load overview."))
            .finally(() => setLoading(false));
    }, []);

    const handleDownload = async (productId) => {
        setDownloadingId(productId);
        try {
            const res = await authFetch(`/downloads/${productId}`);
            if (res.download?.url) {
                window.open(res.download.url, "_blank", "noopener,noreferrer");
                toast.success("Secure download link ready!");
            }
        } catch (err) {
            toast.error(err.message || "Could not generate download link.");
        } finally {
            setDownloadingId(null);
        }
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-28 animate-pulse rounded-2xl border bg-muted/60" />
                    ))}
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="h-72 animate-pulse rounded-2xl border bg-muted/60" />
                    <div className="h-72 animate-pulse rounded-2xl border bg-muted/60" />
                </div>
            </div>
        );
    }

    const stats = data?.stats || {};

    return (
        <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total Purchases"
                    value={stats.totalPurchases ?? 0}
                    hint="Verified paid orders"
                    icon={ShoppingBag}
                    tone="primary"
                />
                <StatCard
                    label="Total Spent"
                    value={formatPrice(stats.totalSpent)}
                    hint="Lifetime marketplace spend"
                    icon={DollarSign}
                    tone="secondary"
                />
                <StatCard
                    label="Downloadable Assets"
                    value={stats.downloadableProducts ?? 0}
                    hint="Ready for instant download"
                    icon={Download}
                    tone="success"
                />
                <StatCard
                    label="Reviews Written"
                    value={stats.totalReviews ?? 0}
                    hint="Verified buyer reviews"
                    icon={MessageSquare}
                    tone="warning"
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Recent purchases */}
                <section className="rounded-2xl border bg-card p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="font-heading text-lg font-semibold">
                            Recent Purchases
                        </h2>
                        <Link
                            href="/dashboard/buyer/purchases"
                            className="text-xs font-medium text-primary-ink hover:underline"
                        >
                            View all
                        </Link>
                    </div>

                    {!data?.recentPurchases?.length ? (
                        <div className="mt-6 rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
                            No purchases yet.{" "}
                            <Link href="/explore" className="font-medium text-foreground underline">
                                Explore products
                            </Link>
                        </div>
                    ) : (
                        <div className="mt-4 divide-y divide-dashed">
                            {data.recentPurchases.map((order) => (
                                <div
                                    key={order.id}
                                    className="flex items-center justify-between gap-4 py-3.5 text-sm"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">
                                            {order.firstItemName}
                                            {order.itemCount > 1 && ` +${order.itemCount - 1} more`}
                                        </p>
                                        <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                                            {order.orderCode} • {formatDate(order.createdAt)}
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-3">
                                        <StatusBadge status={order.status} />
                                        <span className="font-semibold tabular-nums">
                                            {formatPrice(order.total)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Recently accessed downloads */}
                <section className="rounded-2xl border bg-card p-6">
                    <div className="flex items-center justify-between">
                        <h2 className="font-heading text-lg font-semibold">
                            Recent Downloads
                        </h2>
                        <Link
                            href="/dashboard/buyer/purchases"
                            className="text-xs font-medium text-primary-ink hover:underline"
                        >
                            Library
                        </Link>
                    </div>

                    {!data?.recentDownloads?.length ? (
                        <div className="mt-6 rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
                            Your purchased files will appear here for quick access.
                        </div>
                    ) : (
                        <div className="mt-4 space-y-3">
                            {data.recentDownloads.map((item) => (
                                <div
                                    key={`${item.orderCode}-${item.productId}`}
                                    className="flex items-center gap-3 rounded-xl border bg-background p-3"
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={item.thumbnail}
                                        alt={item.name}
                                        className="size-12 shrink-0 rounded-lg bg-muted object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">{item.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {item.lastAccessedAt
                                                ? `Last downloaded ${formatDate(item.lastAccessedAt)}`
                                                : `Purchased ${formatDate(item.purchasedAt)}`}
                                        </p>
                                    </div>
                                    <Button
                                        size="sm"
                                        variant="outline"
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
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
