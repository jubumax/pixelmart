import { CloudOff, Flame } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import SectionShell from "@/components/home/SectionShell";
import FadeIn from "@/components/motion/FadeIn";
import TrendingRow from "@/components/products/TrendingRow";
import { loadSafely } from "@/lib/safe";
import { getTrendingProducts } from "@/services/productService";

const shell = {
    eyebrow: "Trending now",
    title: "What the community is buying",
    description: "The most popular assets right now, ranked by verified sales.",
    href: "/explore?sort=popular",
    linkLabel: "See all popular",
    tone: "muted",
};

export function TrendingProductsSkeleton() {
    return (
        <SectionShell {...shell}>
            <div
                className="grid gap-4 md:grid-flow-col md:grid-rows-3"
                role="status"
                aria-label="Loading trending products"
            >
                {Array.from({ length: 6 }, (_, i) => (
                    <div
                        key={i}
                        className="h-[6.5rem] animate-pulse rounded-2xl border bg-card"
                    />
                ))}
            </div>
        </SectionShell>
    );
}

export default async function TrendingProducts() {
    const { data: products, failed } = await loadSafely(
        () => getTrendingProducts(6),
        "Trending products"
    );

    if (failed) {
        return (
            <SectionShell {...shell}>
                <EmptyState
                    icon={CloudOff}
                    title="We could not load trending products"
                    description="Please refresh the page in a moment."
                />
            </SectionShell>
        );
    }

    if (products.length === 0) {
        return (
            <SectionShell {...shell}>
                <EmptyState
                    icon={Flame}
                    title="Nothing is trending yet"
                    description="Once products start selling, the most popular ones will appear here."
                />
            </SectionShell>
        );
    }

    return (
        <SectionShell {...shell}>
            <FadeIn>
                <ol className="grid gap-4 md:grid-flow-col md:grid-rows-3">
                    {products.map((product, index) => (
                        <TrendingRow key={product.id} product={product} rank={index + 1} />
                    ))}
                </ol>
            </FadeIn>
        </SectionShell>
    );
}