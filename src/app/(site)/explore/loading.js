import Container from "@/components/common/Container";
import ExploreHeader from "@/components/explore/ExploreHeader";
import ProductGridSkeleton from "@/components/products/ProductCardSkeleton";

export default function Loading() {
    return (
        <>
            <ExploreHeader>
                <div className="h-[3.75rem] max-w-2xl animate-pulse rounded-2xl border bg-card" />
            </ExploreHeader>

            <Container className="py-10 sm:py-12">
                <div className="grid gap-8 lg:grid-cols-[17rem_1fr] lg:gap-10">
                    <div className="hidden h-96 animate-pulse rounded-2xl border bg-card lg:block" />
                    <ProductGridSkeleton
                        count={9}
                        className="sm:grid-cols-2 xl:grid-cols-3"
                    />
                </div>
            </Container>
        </>
    );
}