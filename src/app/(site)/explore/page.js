import { Suspense } from "react";
import Container from "@/components/common/Container";
import SearchBar from "@/components/common/SearchBar";
import ExploreHeader from "@/components/explore/ExploreHeader";
import ExploreResults from "@/components/explore/ExploreResults";
import ProductGridSkeleton from "@/components/products/ProductCardSkeleton";
import { pickProductParams, toQueryString } from "@/lib/productQuery";

export const metadata = { title: "Explore Digital Products | PixelMart" };

export default async function ExplorePage({ searchParams }) {
    const params = pickProductParams(await searchParams);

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
                <Suspense
                    key={toQueryString(params)}
                    fallback={<ProductGridSkeleton count={9} />}
                >
                    <ExploreResults params={params} />
                </Suspense>
            </Container>
        </>
    );
}