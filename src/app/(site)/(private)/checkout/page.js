"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
    AlertTriangle,
    CheckCircle2,
    Loader2,
    Lock,
    ShoppingCart,
    Tag,
    X,
} from "lucide-react";
import { toast } from "sonner";
import Container from "@/components/common/Container";
import EmptyState from "@/components/common/EmptyState";
import FileStamp from "@/components/common/FileStamp";
import RoleGuard from "@/components/guards/RoleGuard";
import { useCart } from "@/components/providers/CartProvider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROLES } from "@/constants/roles";
import { authFetch } from "@/lib/authFetch";
import { formatPrice } from "@/lib/format";

const ISSUE_LABELS = {
    unavailable: "No longer available for purchase",
    already_purchased: "Already in your library",
    own_product: "You cannot buy your own product",
};

function CheckoutContent() {
    const searchParams = useSearchParams();
    const buyNowId = searchParams.get("buyNow");
    const { items: cartItems, hydrated } = useCart();

    const productIds = useMemo(() => {
        if (buyNowId) return [buyNowId];
        return cartItems.map((item) => item.id);
    }, [buyNowId, cartItems]);

    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [couponInput, setCouponInput] = useState("");
    const [appliedCode, setAppliedCode] = useState("");
    const [applyingCoupon, setApplyingCoupon] = useState(false);
    const [paying, setPaying] = useState(false);

    const loadPreview = useCallback(
        async (code = appliedCode) => {
            if (!hydrated && !buyNowId) return;
            if (productIds.length === 0) {
                setSummary(null);
                setLoading(false);
                return;
            }
            setLoading(true);
            try {
                const body = { items: productIds.map((productId) => ({ productId })) };
                if (code) body.couponCode = code;
                const data = await authFetch("/orders/preview", {
                    method: "POST",
                    body,
                });
                setSummary(data.summary);
                if (data.summary?.couponError) {
                    toast.error(data.summary.couponError);
                    if (code) setAppliedCode("");
                } else if (code && data.summary?.coupon) {
                    toast.success(`Coupon ${data.summary.coupon.code} applied!`);
                }
            } catch (error) {
                toast.error(error.message || "Could not load checkout summary.");
            } finally {
                setLoading(false);
            }
        },
        [hydrated, buyNowId, productIds, appliedCode]
    );

    useEffect(() => {
        loadPreview(appliedCode);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hydrated, buyNowId, productIds.join(",")]);

    const handleApplyCoupon = async (e) => {
        e.preventDefault();
        const trimmed = couponInput.trim().toUpperCase();
        if (!trimmed) return;
        setApplyingCoupon(true);
        setAppliedCode(trimmed);
        await loadPreview(trimmed);
        setApplyingCoupon(false);
    };

    const handleRemoveCoupon = async () => {
        setAppliedCode("");
        setCouponInput("");
        await loadPreview("");
    };

    const handlePay = async () => {
        if (!summary?.canCheckout) return;
        setPaying(true);
        try {
            const orderBody = { items: productIds.map((productId) => ({ productId })) };
            if (summary.coupon?.code) orderBody.couponCode = summary.coupon.code;

            const orderRes = await authFetch("/orders", {
                method: "POST",
                body: orderBody,
            });

            const checkoutRes = await authFetch("/payments/checkout", {
                method: "POST",
                body: { orderId: orderRes.order.id },
            });

            if (checkoutRes.url) {
                if (!buyNowId) {
                    sessionStorage.setItem("pixelmart_clear_cart_after_pay", "1");
                }
                window.location.href = checkoutRes.url;
            } else {
                toast.error("Could not start Stripe checkout session.");
                setPaying(false);
            }
        } catch (error) {
            toast.error(error.message || "Payment initiation failed.");
            setPaying(false);
        }
    };

    if (loading) {
        return (
            <div className="mt-8 grid gap-8 lg:grid-cols-12">
                <div className="h-64 animate-pulse rounded-2xl border bg-muted/60 lg:col-span-7" />
                <div className="h-72 animate-pulse rounded-2xl border bg-muted/60 lg:col-span-5" />
            </div>
        );
    }

    if (productIds.length === 0) {
        return (
            <div className="mt-10">
                <EmptyState
                    icon={ShoppingCart}
                    title="Nothing to check out"
                    description="Add digital assets to your cart before proceeding to checkout."
                    action={
                        <Link href="/explore" className={buttonVariants()}>
                            Explore Products
                        </Link>
                    }
                />
            </div>
        );
    }

    return (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Items & issues */}
            <div className="space-y-4 lg:col-span-7">
                {summary?.issues?.length > 0 && (
                    <div className="rounded-2xl border border-warning/40 bg-warning/10 p-5">
                        <div className="flex items-center gap-2 font-semibold">
                            <AlertTriangle className="size-4 text-warning" />
                            Some items cannot be purchased
                        </div>
                        <ul className="mt-2 space-y-1 text-sm text-foreground/85">
                            {summary.issues.map((issue) => (
                                <li key={issue.productId}>
                                    <span className="font-medium">
                                        {issue.name || issue.productId}
                                    </span>{" "}
                                    — {ISSUE_LABELS[issue.reason] || issue.reason}
                                </li>
                            ))}
                        </ul>
                        <Link
                            href="/cart"
                            className="mt-3 inline-block text-sm font-medium underline underline-offset-4"
                        >
                            Update cart
                        </Link>
                    </div>
                )}

                <div className="rounded-2xl border bg-card p-6">
                    <h2 className="font-heading text-lg font-semibold">
                        Items in this order ({summary?.items?.length || 0})
                    </h2>

                    <div className="mt-4 divide-y divide-dashed">
                        {(summary?.items || []).map((item) => (
                            <div
                                key={item.productId}
                                className="flex items-center gap-4 py-4 first:pt-2 last:pb-0"
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={item.thumbnail}
                                    alt={item.name}
                                    className="size-16 shrink-0 rounded-xl bg-muted object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-medium">{item.name}</p>
                                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                        <span>by {item.sellerName}</span>
                                        <FileStamp type={item.fileType} />
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold tabular-nums">
                                        {formatPrice(item.price)}
                                    </p>
                                    {item.originalPrice > item.price && (
                                        <p className="text-xs text-muted-foreground line-through tabular-nums">
                                            {formatPrice(item.originalPrice)}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Order Summary & Coupon */}
            <aside className="lg:col-span-5">
                <div className="rounded-2xl border bg-card p-6 lg:sticky lg:top-24">
                    <h2 className="font-heading text-xl font-semibold">Order Summary</h2>

                    {/* Coupon input */}
                    <form onSubmit={handleApplyCoupon} className="mt-5 flex gap-2">
                        <div className="relative flex-1">
                            <Tag className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={couponInput}
                                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                                placeholder="Coupon code"
                                className="pl-9 uppercase"
                                disabled={Boolean(summary?.coupon)}
                            />
                        </div>
                        {summary?.coupon ? (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleRemoveCoupon}
                            >
                                <X className="size-4" />
                                Remove
                            </Button>
                        ) : (
                            <Button
                                type="submit"
                                variant="outline"
                                disabled={applyingCoupon || !couponInput.trim()}
                            >
                                {applyingCoupon && <Loader2 className="size-4 animate-spin" />}
                                Apply
                            </Button>
                        )}
                    </form>

                    {summary?.coupon && (
                        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-success">
                            <CheckCircle2 className="size-3.5" />
                            {summary.coupon.code} applied (
                            {summary.coupon.discountType === "percent"
                                ? `${summary.coupon.discountValue}% off`
                                : `${formatPrice(summary.coupon.discountValue)} off`}
                            )
                        </p>
                    )}

                    <dl className="mt-6 space-y-3 border-y border-dashed py-5 text-sm">
                        <div className="flex justify-between">
                            <dt className="text-muted-foreground">Subtotal</dt>
                            <dd className="font-medium tabular-nums">
                                {formatPrice(summary?.subtotal)}
                            </dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-muted-foreground">Applicable Discount</dt>
                            <dd className="font-medium text-success tabular-nums">
                                −{formatPrice(summary?.discount)}
                            </dd>
                        </div>
                    </dl>

                    <div className="mt-5 flex items-baseline justify-between">
                        <span className="font-medium">Final Amount</span>
                        <span className="font-heading text-3xl font-semibold tabular-nums">
                            {formatPrice(summary?.total)}
                        </span>
                    </div>

                    <Button
                        size="lg"
                        className="mt-6 h-12 w-full text-base"
                        disabled={!summary?.canCheckout || paying}
                        onClick={handlePay}
                    >
                        {paying ? (
                            <>
                                <Loader2 className="size-4 animate-spin" />
                                Redirecting to Stripe...
                            </>
                        ) : (
                            <>
                                <Lock className="size-4" />
                                Pay with Stripe
                            </>
                        )}
                    </Button>

                    <p className="mt-3 text-center text-xs text-muted-foreground">
                        All prices and discounts are verified server-side. Instant download unlocked after payment.
                    </p>
                </div>
            </aside>
        </div>
    );
}

export default function CheckoutPage() {
    return (
        <RoleGuard allowed={[ROLES.BUYER]}>
            <section className="py-12 md:py-16">
                <Container>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                        Secure Checkout
                    </p>
                    <h1 className="mt-2 heading-section">Review & pay</h1>

                    <Suspense
                        fallback={
                            <div className="mt-8 h-72 animate-pulse rounded-2xl border bg-muted/60" />
                        }
                    >
                        <CheckoutContent />
                    </Suspense>
                </Container>
            </section>
        </RoleGuard>
    );
}
