"use client";

import Link from "next/link";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import FileStamp from "@/components/common/FileStamp";
import { useCart } from "@/components/providers/CartProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";

export default function BuyerWishlistPage() {
    const { products, loading, toggleWishlist } = useWishlist();
    const { addItem } = useCart();

    if (loading) {
        return <div className="h-64 animate-pulse rounded-2xl border bg-muted/60" />;
    }

    if (products.length === 0) {
        return (
            <EmptyState
                icon={Heart}
                title="Your wishlist is empty"
                description="Tap the heart button on any product details page to save digital assets for later."
                action={
                    <Link href="/explore" className={buttonVariants()}>
                        Explore Products
                    </Link>
                }
            />
        );
    }

    return (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
                <article
                    key={product.id}
                    className="flex flex-col overflow-hidden rounded-2xl border bg-card"
                >
                    <Link
                        href={`/products/${product.id}`}
                        className="relative aspect-[4/3] overflow-hidden bg-muted"
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={product.thumbnail}
                            alt={product.name}
                            className="size-full object-cover"
                        />
                        <FileStamp type={product.fileType} className="absolute left-3 top-3" />
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                            {product.categoryName}
                        </p>
                        <Link
                            href={`/products/${product.id}`}
                            className="mt-1.5 line-clamp-1 font-heading text-lg font-semibold hover:text-primary-ink"
                        >
                            {product.name}
                        </Link>
                        <p className="mt-2 font-heading text-xl font-semibold tabular-nums">
                            {formatPrice(product.finalPrice)}
                        </p>

                        <div className="mt-auto flex gap-2 pt-4">
                            <Button
                                size="sm"
                                className="flex-1"
                                onClick={() => addItem(product)}
                            >
                                <ShoppingCart className="size-3.5" />
                                Add to Cart
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                aria-label={`Remove ${product.name}`}
                                onClick={() => toggleWishlist(product.id, product.name)}
                            >
                                <Trash2 className="size-3.5 text-destructive" />
                            </Button>
                        </div>
                    </div>
                </article>
            ))}
        </div>
    );
}
