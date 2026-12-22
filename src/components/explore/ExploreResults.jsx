import Link from "next/link";
import {
    CloudOff,
    PackageOpen,
    SearchX,
    SlidersHorizontal,
    X,
} from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import ProductGrid from "@/components/products/ProductGrid";
import { buttonVariants } from "@/components/ui/button";
import { toQueryString } from "@/lib/productQuery";
import { getProducts } from "@/services/productService";


function ResultsSummary({ total, params }) {
    const { search, page, ...others } = params;
    const withoutSearch = toQueryString(others);

    return (
        <div className="mb-6 flex flex-wrap items-center gap-3">
            <p className="text-sm text-muted-foreground">
                <span className="font-semibold tabular-nums text-foreground">
                    {total}
                </span>{" "}
                {total === 1 ? "result" : "results"}
                {search && (
                    <>
                        {" "}
                        for <span className="font-medium text-foreground">“{search}”</span>
                    </>
                )}
            </p>

            {search && (
                <Link
                    href={withoutSearch ? `/explore?${withoutSearch}` : "/explore"}
                    className="inline-flex items-center gap-1 rounded-full border bg-card px-3 py-1 text-xs font-medium transition-colors hover:border-foreground"
                >
                    Clear search <X className="size-3" aria-hidden="true" />
                </Link>
            )}
        </div>
    );
}

function ResultsError({ error, params }) {
    const query = toQueryString(params);

    if (error.status === 400) {
        return (
            <EmptyState
                icon={SlidersHorizontal}
                title="Some filters are not valid"
                description="The link you followed has a filter we do not understand. Start again with all products."
                action={
                    <Link href="/explore" className={buttonVariants()}>
                        Show all products
                    </Link>
                }
            />
        );
    }

    return (
        <EmptyState
            icon={CloudOff}
            title="We could not load products"
            description="Something went wrong while fetching the results. Please try again in a moment."
            action={
                <Link
                    href={query ? `/explore?${query}` : "/explore"}
                    className={buttonVariants({ variant: "outline" })}
                >
                    Try again
                </Link>
            }
        />
    );
}

function NoResults({ params }) {
    const hasFilters = Object.keys(params).some((key) => key !== "page");

    if (!hasFilters) {
        return (
            <EmptyState
                icon={PackageOpen}
                title="No products yet"
                description="Approved products will appear here as soon as creators publish them."
            />
        );
    }

    return (
        <EmptyState
            icon={SearchX}
            title={
                params.search
                    ? `No results for “${params.search}”`
                    : "No products match these filters"
            }
            description="Try a different keyword, or remove some filters to see more products."
            action={
                <Link href="/explore" className={buttonVariants()}>
                    Browse all products
                </Link>
            }
        />
    );
}

export default async function ExploreResults({ params }) {
    let data;
    try {
        data = await getProducts(params);
    } catch (error) {
        console.error("Explore failed:", error.message);
        return <ResultsError error={error} params={params} />;
    }

    const { products, pagination } = data;
    if (products.length === 0) return <NoResults params={params} />;

    return (
        <div>
            <ResultsSummary total={pagination.total} params={params} />
            <ProductGrid products={products} />
        </div>
    );
}