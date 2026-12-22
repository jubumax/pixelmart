"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Ban } from "lucide-react";
import Container from "@/components/common/Container";
import { buttonVariants } from "@/components/ui/button";
import { authFetch } from "@/lib/authFetch";

function CancelledContent() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get("order_id");

    useEffect(() => {
        if (!orderId) return;
        authFetch("/payments/cancel", {
            method: "POST",
            body: { orderId },
        }).catch(() => {
            // best-effort cancellation update
        });
    }, [orderId]);

    return (
        <div className="mx-auto max-w-lg rounded-2xl border bg-card p-10 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-warning/15 text-warning">
                <Ban className="size-9" />
            </div>

            <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-warning">
                Payment Cancelled
            </p>
            <h1 className="mt-2 font-heading text-3xl font-semibold">
                Checkout was cancelled
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
                Your items are still waiting in your cart whenever you’re ready to complete your order.
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link href="/cart" className={buttonVariants({ size: "lg" })}>
                    Return to Cart
                </Link>
                <Link
                    href="/explore"
                    className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                    Explore Products
                </Link>
            </div>
        </div>
    );
}

export default function PaymentCancelledPage() {
    return (
        <section className="py-16 md:py-24">
            <Container>
                <Suspense
                    fallback={
                        <div className="mx-auto h-64 max-w-lg animate-pulse rounded-2xl border bg-muted/60" />
                    }
                >
                    <CancelledContent />
                </Suspense>
            </Container>
        </section>
    );
}
