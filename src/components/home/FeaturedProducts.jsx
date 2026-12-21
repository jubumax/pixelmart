import Link from "next/link";
import { ArrowRight, CloudOff, PackageOpen } from "lucide-react";
import Container from "@/components/common/Container";
import EmptyState from "@/components/common/EmptyState";
import SectionHeading from "@/components/common/SectionHeading";
import FadeIn from "@/components/motion/FadeIn";
import ProductGrid from "@/components/products/ProductGrid";
import ProductGridSkeleton from "@/components/products/ProductCardSkeleton";
import { buttonVariants } from "@/components/ui/button";
import { getFeaturedProducts } from "@/services/productService";

function Shell({ children }) {
    return (
        <section className="section-y">
            <Container>
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <SectionHeading
                        eyebrow="Featured"
                        title="Top-rated picks from our creators"
                        description="Hand-picked assets with the best ratings from verified buyers."
                    />

                    <Link
                        href="/explore"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-ink underline-offset-4 hover:underline"
                    >
                        View all products <ArrowRight className="size-4" />
                    </Link>
                </div>

                <div className="mt-10">{children}</div>
            </Container>
        </section>
    );
}

export function FeaturedProductsSkeleton() {
    return (
        <Shell>
            <ProductGridSkeleton count={6} />
        </Shell>
    );
}

export default async function FeaturedProducts() {
    let products = [];
    let failed = false;

    try {
        products = await getFeaturedProducts(6);
    } catch (error) {
        console.error("Featured products failed:", error.message);
        failed = true;
    }

    if (failed) {
        return (
            <Shell>
                <EmptyState
                    icon={CloudOff}
                    title="We could not load products"
                    description="Something went wrong while fetching the latest assets. Please refresh the page in a moment."
                />
            </Shell>
        );
    }

    if (products.length === 0) {
        return (
            <Shell>
                <EmptyState
                    icon={PackageOpen}
                    title="No products yet"
                    description="Approved products will show up here as soon as creators publish them."
                    action={
                        <Link
                            href="/become-seller"
                            className={buttonVariants({ variant: "outline" })}
                        >
                            Become a seller
                        </Link>
                    }
                />
            </Shell>
        );
    }

    return (
        <Shell>
            <FadeIn>
                <ProductGrid products={products} />
            </FadeIn>
        </Shell>
    );
}