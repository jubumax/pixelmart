"use client";

import Loader from "@/components/common/Loader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShoppingCart, Trash2 } from "lucide-react";
import Container from "@/components/common/Container";
import EmptyState from "@/components/common/EmptyState";
import FileStamp from "@/components/common/FileStamp";
import { useCart } from "@/components/providers/CartProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROLES } from "@/constants/roles";
import { useAuth } from "@/hooks/useAuth";
import { formatPrice } from "@/lib/format";
import { toast } from "sonner";

export default function CartPage() {
    const router = useRouter();
    const { user } = useAuth();
    const { items, subtotal, discount, total, hydrated, removeItem, clearCart } =
        useCart();

    const handleCheckout = () => {
        if (!user) {
            toast.info("Please log in to continue to checkout.");
            router.push("/login?redirect=/checkout");
            return;
        }
        if (user.role !== ROLES.BUYER) {
            toast.error("Checkout is available for buyer accounts.");
            return;
        }
        router.push("/checkout");
    };

    return (
        <section className="py-12 md:py-16">
            <Container>
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                            Shopping Cart
                        </p>
                        <h1 className="mt-2 heading-section">Your digital bag</h1>
                    </div>
                    {items.length > 0 && (
                        <Button className="hover:text-destructive" variant="outline" size="sm" onClick={clearCart}>
                            Clear cart
                        </Button>
                    )}
                </div>

                {!hydrated ? (
                    <Loader />
                ) : items.length === 0 ? (
                    <div className="mt-10">
                        <EmptyState
                            icon={ShoppingCart}
                            title="Your cart is empty"
                            description="Explore curated UI kits, templates, source code, and graphics to add them to your bag."
                            action={
                                <Link href="/explore" className={buttonVariants()}>
                                    Explore Products
                                </Link>
                            }
                        />
                    </div>
                ) : (
                    <div className="mt-8 grid gap-8 lg:grid-cols-12">
                        <div className="space-y-4 lg:col-span-8">
                            {items.map((item) => (
                                <article
                                    key={item.id}
                                    className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center"
                                >
                                    <Link
                                        href={`/products/${item.id}`}
                                        className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-36"
                                    >
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={item.thumbnail}
                                            alt={item.name}
                                            className="size-full object-cover"
                                        />
                                    </Link>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                                                {item.categoryName}
                                            </span>
                                            <FileStamp type={item.fileType} />
                                        </div>

                                        <Link
                                            href={`/products/${item.id}`}
                                            className="mt-1.5 block font-heading text-lg font-semibold hover:text-primary-ink"
                                        >
                                            {item.name}
                                        </Link>

                                        <p className="mt-0.5 text-sm text-muted-foreground">
                                            by {item.sellerName}
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                                        <div className="text-right">
                                            <p className="font-heading text-xl font-semibold tabular-nums">
                                                {formatPrice(item.finalPrice)}
                                            </p>
                                            {item.discountPrice != null && (
                                                <p className="text-xs text-muted-foreground line-through tabular-nums">
                                                    {formatPrice(item.price)}
                                                </p>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeItem(item.id)}
                                            aria-label={`Remove ${item.name}`}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-transparent px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive focus-visible:border-destructive/40 focus-visible:bg-destructive/10 focus-visible:text-destructive focus-visible:outline-none"
                                        >
                                            <Trash2 className="size-3.5" />
                                            Remove
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>

                        <aside className="lg:col-span-4">
                            <div className="rounded-2xl border bg-card p-6 lg:sticky lg:top-24">
                                <h2 className="font-heading text-xl font-semibold">
                                    Order Summary
                                </h2>

                                <dl className="mt-5 space-y-3 border-b border-dashed pb-5 text-sm">
                                    <div className="flex justify-between">
                                        <dt className="text-muted-foreground">
                                            Subtotal ({items.length}{" "}
                                            {items.length === 1 ? "item" : "items"})
                                        </dt>
                                        <dd className="font-medium tabular-nums">
                                            {formatPrice(subtotal)}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Product Discount</dt>
                                        <dd className="font-medium text-success tabular-nums">
                                            −{formatPrice(discount)}
                                        </dd>
                                    </div>
                                </dl>

                                <div className="mt-5 flex items-baseline justify-between">
                                    <span className="font-medium">Estimated Total</span>
                                    <span className="font-heading text-2xl font-semibold tabular-nums">
                                        {formatPrice(total)}
                                    </span>
                                </div>

                                <p className="mt-2 text-xs text-muted-foreground">
                                    Have a coupon code? You can apply it on the next step.
                                </p>

                                <Button
                                    size="lg"
                                    className="mt-6 h-12 w-full"
                                    onClick={handleCheckout}
                                >
                                    Proceed to Checkout
                                    <ArrowRight className="size-4" />
                                </Button>

                                <Link
                                    href="/explore"
                                    className="mt-3 block text-center text-sm text-muted-foreground hover:text-foreground"
                                >
                                    Continue browsing
                                </Link>
                            </div>
                        </aside>
                    </div>
                )}
            </Container>
        </section>
    );
}
