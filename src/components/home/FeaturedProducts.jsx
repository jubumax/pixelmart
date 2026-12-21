import Link from "next/link";
import { CloudOff, PackageOpen } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import SectionShell from "@/components/home/SectionShell";
import FadeIn from "@/components/motion/FadeIn";
import ProductGrid from "@/components/products/ProductGrid";
import ProductGridSkeleton from "@/components/products/ProductCardSkeleton";
import { buttonVariants } from "@/components/ui/button";
import { loadSafely } from "@/lib/safe";
import { getFeaturedProducts } from "@/services/productService";

const shell = {
    eyebrow: "Featured",
    title: "Top-rated picks from our creators",
    description: "Hand-picked assets with the best ratings from verified buyers.",
    href: "/explore",
    linkLabel: "View all products",
};

export function FeaturedProductsSkeleton() {
    return (
        <SectionShell {...shell}>
            <ProductGridSkeleton count={6} />
        </SectionShell>
    );
}

export default async function FeaturedProducts() {
    const { data: products, failed } = await loadSafely(
        () => getFeaturedProducts(6),
        "Featured products"
    );

    if (failed) {
        return (
            <SectionShell {...shell}>
                <EmptyState
                    icon={CloudOff}
                    title="We could not load products"
                    description="Something went wrong while fetching the latest assets. Please refresh the page in a moment."
                />
            </SectionShell>
        );
    }

    if (products.length === 0) {
        return (
            <SectionShell {...shell}>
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
            </SectionShell>
        );
    }

    return (
        <SectionShell {...shell}>
            <FadeIn>
                <ProductGrid products={products} />
            </FadeIn>
        </SectionShell>
    );
}