import { CloudOff, PackageOpen } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import SectionShell from "@/components/home/SectionShell";
import FadeIn from "@/components/motion/FadeIn";
import ProductGrid from "@/components/products/ProductGrid";
import ProductGridSkeleton from "@/components/products/ProductCardSkeleton";
import { loadSafely } from "@/lib/safe";
import { getRecentProducts } from "@/services/productService";

const shell = {
    eyebrow: "Fresh Drops",
    title: "Recently added assets",
    description: "The newest approved releases just published by independent creators.",
    href: "/explore?sort=recent",
    linkLabel: "Browse newest",
    tone: "muted",
};

export function RecentlyAddedSkeleton() {
    return (
        <SectionShell {...shell}>
            <ProductGridSkeleton count={3} />
        </SectionShell>
    );
}

export default async function RecentlyAdded() {
    const { data: products, failed } = await loadSafely(
        () => getRecentProducts(3),
        "Recently added products"
    );

    if (failed) {
        return (
            <SectionShell {...shell}>
                <EmptyState
                    icon={CloudOff}
                    title="Could not load recent releases"
                    description="Please refresh the page in a moment."
                />
            </SectionShell>
        );
    }

    if (!products || products.length === 0) {
        return (
            <SectionShell {...shell}>
                <EmptyState
                    icon={PackageOpen}
                    title="No recent releases yet"
                    description="Newly approved digital assets will appear here automatically."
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
