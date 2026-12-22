"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { GitCompareArrows, ShoppingCart, Trash2 } from "lucide-react";
import Container from "@/components/common/Container";
import EmptyState from "@/components/common/EmptyState";
import FileStamp from "@/components/common/FileStamp";
import Rating from "@/components/common/Rating";
import { useCart } from "@/components/providers/CartProvider";
import { useCompare } from "@/components/providers/CompareProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { formatDate, formatFileSize, formatPrice } from "@/lib/format";

function CompareContent() {
    const searchParams = useSearchParams();
    const { items: compareItems, removeCompare, clearCompare } = useCompare();
    const { addItem } = useCart();

    const queryIds = searchParams.get("ids");
    const ids = queryIds
        ? queryIds.split(",").filter(Boolean).slice(0, 3)
        : compareItems.map((i) => i.id);

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (ids.length === 0) {
            setProducts([]);
            setLoading(false);
            return;
        }
        setLoading(true);
        apiFetch(`/products/compare?ids=${ids.join(",")}`)
            .then((data) => setProducts(data.products || []))
            .catch(() => setProducts([]))
            .finally(() => setLoading(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ids.join(",")]);

    if (loading) {
        return <div className="mt-8 h-80 animate-pulse rounded-2xl border bg-muted/60" />;
    }

    if (products.length === 0) {
        return (
            <div className="mt-10">
                <EmptyState
                    icon={GitCompareArrows}
                    title="No products selected to compare"
                    description="Open any product details page and click Compare to line up to 3 digital assets side by side."
                    action={
                        <Link href="/explore" className={buttonVariants()}>
                            Explore Products
                        </Link>
                    }
                />
            </div>
        );
    }

    const rows = [
        {
            label: "Price",
            render: (p) => (
                <div className="flex items-baseline gap-2">
                    <span className="font-heading text-xl font-semibold tabular-nums">
                        {formatPrice(p.finalPrice)}
                    </span>
                    {p.discountPrice != null && (
                        <span className="text-xs text-muted-foreground line-through tabular-nums">
                            {formatPrice(p.price)}
                        </span>
                    )}
                </div>
            ),
        },
        { label: "Category", render: (p) => p.categoryName },
        { label: "File Type", render: (p) => <FileStamp type={p.fileType} /> },
        { label: "File Size", render: (p) => formatFileSize(p.fileSize) },
        {
            label: "Rating",
            render: (p) => <Rating value={p.averageRating} count={p.reviewCount} />,
        },
        { label: "Total Sales", render: (p) => `${p.totalSales || 0} sales` },
        { label: "Creator", render: (p) => p.sellerName },
        { label: "Last Updated", render: (p) => formatDate(p.updatedAt) },
        {
            label: "Tags",
            render: (p) =>
                p.tags?.length ? (
                    <div className="flex flex-wrap gap-1.5">
                        {p.tags.slice(0, 4).map((tag) => (
                            <span
                                key={tag}
                                className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                            >
                                #{tag}
                            </span>
                        ))}
                    </div>
                ) : (
                    "—"
                ),
        },
    ];

    return (
        <div className="mt-8 space-y-5">
            <div className="flex justify-end">
                <Button variant="ghost" size="sm" onClick={clearCompare}>
                    Clear comparison
                </Button>
            </div>

            <div className="overflow-x-auto rounded-2xl border bg-card">
                <table className="w-full min-w-[640px] border-collapse text-sm">
                    <thead>
                        <tr className="border-b">
                            <th className="w-40 p-5 text-left font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Feature
                            </th>
                            {products.map((product) => (
                                <th key={product.id} className="w-64 p-5 text-left align-top">
                                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={product.thumbnail}
                                            alt={product.name}
                                            className="size-full object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeCompare(product.id)}
                                            aria-label={`Remove ${product.name}`}
                                            className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-background/90 text-muted-foreground transition-colors hover:text-destructive"
                                        >
                                            <Trash2 className="size-4" />
                                        </button>
                                    </div>
                                    <Link
                                        href={`/products/${product.id}`}
                                        className="mt-3 block font-heading text-base font-semibold hover:text-primary-ink"
                                    >
                                        {product.name}
                                    </Link>
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-dashed">
                        {rows.map((row) => (
                            <tr key={row.label}>
                                <td className="p-5 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                                    {row.label}
                                </td>
                                {products.map((product) => (
                                    <td key={product.id} className="p-5 align-middle">
                                        {row.render(product)}
                                    </td>
                                ))}
                            </tr>
                        ))}

                        <tr>
                            <td className="p-5 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                                Actions
                            </td>
                            {products.map((product) => (
                                <td key={product.id} className="p-5">
                                    <div className="flex flex-col gap-2">
                                        <Button
                                            size="sm"
                                            onClick={() => addItem(product)}
                                        >
                                            <ShoppingCart className="size-3.5" />
                                            Add to Cart
                                        </Button>
                                        <Link
                                            href={`/products/${product.id}`}
                                            className={buttonVariants({
                                                variant: "outline",
                                                size: "sm",
                                            })}
                                        >
                                            View Details
                                        </Link>
                                    </div>
                                </td>
                            ))}
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default function ComparePage() {
    return (
        <section className="py-12 md:py-16">
            <Container>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                    Side by Side
                </p>
                <h1 className="mt-2 heading-section">Compare digital products</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    Evaluate pricing, file format, ratings, and specs across up to 3 assets.
                </p>

                <Suspense
                    fallback={
                        <div className="mt-8 h-80 animate-pulse rounded-2xl border bg-muted/60" />
                    }
                >
                    <CompareContent />
                </Suspense>
            </Container>
        </section>
    );
}
