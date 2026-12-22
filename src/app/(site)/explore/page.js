import { Suspense } from "react";
import Container from "@/components/common/Container";
import SearchBar from "@/components/common/SearchBar";
import ExploreFilters from "@/components/explore/ExploreFilters";
import ExploreHeader from "@/components/explore/ExploreHeader";
import ExploreResults from "@/components/explore/ExploreResults";
import ProductGridSkeleton from "@/components/products/ProductCardSkeleton";
import { loadSafely } from "@/lib/safe";
import { pickProductParams, toQueryString } from "@/lib/productQuery";
import { getCategories } from "@/services/categoryService";

export const metadata = { title: "Explore Digital Products | PixelMart" };

export default async function ExplorePage({ searchParams }) {
    const params = pickProductParams(await searchParams);
    const queryKey = toQueryString(params);

    const { data } = await loadSafely(() => getCategories(), "Categories");
    const categories = data ?? [];

    return (
        <>
            <ExploreHeader>
                <SearchBar
                    key={params.search ?? ""}
                    defaultValue={params.search ?? ""}
                    extraParams={params}
                    className="max-w-2xl"
                />
            </ExploreHeader>

            <Container className="py-10 sm:py-12">
                <div className="grid gap-8 lg:grid-cols-[17rem_1fr] lg:gap-10">
                    <ExploreFilters
                        key={queryKey}
                        params={params}
                        categories={categories}
                    />

                    <div className="min-w-0">
                        <Suspense
                            key={queryKey}
                            fallback={
                                <ProductGridSkeleton
                                    count={9}
                                    className="sm:grid-cols-2 xl:grid-cols-3"
                                />
                            }
                        >
                            <ExploreResults params={params} categories={categories} />
                        </Suspense>
                    </div>
                </div>
            </Container>
        </>
    );
}