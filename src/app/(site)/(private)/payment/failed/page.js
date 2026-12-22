import Link from "next/link";
import { AlertCircle } from "lucide-react";
import Container from "@/components/common/Container";
import { buttonVariants } from "@/components/ui/button";

export const metadata = {
    title: "Payment Failed — PixelMart",
};

export default function PaymentFailedPage() {
    return (
        <section className="py-16 md:py-24">
            <Container>
                <div className="mx-auto max-w-lg rounded-2xl border bg-card p-10 text-center">
                    <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                        <AlertCircle className="size-9" />
                    </div>

                    <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-destructive">
                        Payment Failed
                    </p>
                    <h1 className="mt-2 font-heading text-3xl font-semibold">
                        We couldn’t process your payment
                    </h1>
                    <p className="mt-3 text-sm text-muted-foreground">
                        No charge was completed. Please double-check your card details and try checking out again.
                    </p>

                    <div className="mt-7 flex flex-wrap justify-center gap-3">
                        <Link href="/cart" className={buttonVariants({ size: "lg" })}>
                            Try Again
                        </Link>
                        <Link
                            href="/explore"
                            className={buttonVariants({ variant: "outline", size: "lg" })}
                        >
                            Explore Products
                        </Link>
                    </div>
                </div>
            </Container>
        </section>
    );
}
