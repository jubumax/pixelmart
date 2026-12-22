"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Download, Loader2, XCircle } from "lucide-react";
import Container from "@/components/common/Container";
import { useCart } from "@/components/providers/CartProvider";
import { buttonVariants } from "@/components/ui/button";
import { authFetch } from "@/lib/authFetch";
import { formatPrice } from "@/lib/format";

function SuccessContent() {
    const searchParams = useSearchParams();
    const sessionId = searchParams.get("session_id");
    const { clearCart } = useCart();

    const [status, setStatus] = useState("verifying"); // verifying | paid | unpaid | error
    const [order, setOrder] = useState(null);
    const [errorMsg, setErrorMsg] = useState("");

    useEffect(() => {
        if (!sessionId) {
            setStatus("error");
            setErrorMsg("Missing payment session ID.");
            return;
        }

        let cancelled = false;
        authFetch("/payments/verify", {
            method: "POST",
            body: { sessionId },
        })
            .then((data) => {
                if (cancelled) return;
                setOrder(data.order || null);
                if (data.paid) {
                    setStatus("paid");
                    if (sessionStorage.getItem("pixelmart_clear_cart_after_pay") === "1") {
                        clearCart();
                        sessionStorage.removeItem("pixelmart_clear_cart_after_pay");
                    }
                } else {
                    setStatus("unpaid");
                }
            })
            .catch((err) => {
                if (cancelled) return;
                setStatus("error");
                setErrorMsg(err.message || "Could not verify payment status.");
            });

        return () => {
            cancelled = true;
        };
    }, [sessionId, clearCart]);

    if (status === "verifying") {
        return (
            <div className="mx-auto max-w-lg rounded-2xl border bg-card p-10 text-center">
                <Loader2 className="mx-auto size-10 animate-spin text-primary" />
                <h1 className="mt-5 font-heading text-2xl font-semibold">
                    Verifying your payment...
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    We’re confirming your transaction securely with Stripe. Please don’t close this tab.
                </p>
            </div>
        );
    }

    if (status === "paid") {
        return (
            <div className="mx-auto max-w-xl rounded-2xl border bg-card p-8 text-center md:p-10">
                <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/15 text-success">
                    <CheckCircle2 className="size-9" />
                </div>

                <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-success">
                    Payment Verified
                </p>
                <h1 className="mt-2 font-heading text-3xl font-semibold">
                    Thank you for your purchase!
                </h1>
                <p className="mt-3 text-sm text-muted-foreground">
                    Your digital assets are unlocked and ready for instant secure download.
                </p>

                {order && (
                    <div className="mt-6 rounded-xl border bg-muted/40 p-5 text-left text-sm">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Order ID</span>
                            <span className="font-mono font-semibold">{order.orderCode}</span>
                        </div>
                        <div className="mt-2 flex justify-between">
                            <span className="text-muted-foreground">Items</span>
                            <span className="font-medium">{order.items?.length || 0}</span>
                        </div>
                        <div className="mt-2 flex justify-between border-t border-dashed pt-2">
                            <span className="text-muted-foreground">Total Paid</span>
                            <span className="font-heading text-lg font-semibold tabular-nums">
                                {formatPrice(order.total)}
                            </span>
                        </div>
                    </div>
                )}

                <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <Link
                        href="/dashboard/buyer/purchases"
                        className={buttonVariants({ size: "lg" })}
                    >
                        <Download className="size-4" />
                        Go to My Purchases
                    </Link>
                    <Link
                        href="/explore"
                        className={buttonVariants({ variant: "outline", size: "lg" })}
                    >
                        Continue Exploring
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-lg rounded-2xl border bg-card p-10 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <XCircle className="size-8" />
            </div>
            <h1 className="mt-5 font-heading text-2xl font-semibold">
                {status === "unpaid" ? "Payment not completed" : "Verification issue"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
                {errorMsg ||
                    "Your payment has not been confirmed as paid yet. Please check your purchase history or try again."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href="/dashboard/buyer/purchases" className={buttonVariants()}>
                    Check Purchases
                </Link>
                <Link href="/cart" className={buttonVariants({ variant: "outline" })}>
                    Back to Cart
                </Link>
            </div>
        </div>
    );
}

export default function PaymentSuccessPage() {
    return (
        <section className="py-16 md:py-24">
            <Container>
                <Suspense
                    fallback={
                        <div className="mx-auto h-64 max-w-lg animate-pulse rounded-2xl border bg-muted/60" />
                    }
                >
                    <SuccessContent />
                </Suspense>
            </Container>
        </section>
    );
}
