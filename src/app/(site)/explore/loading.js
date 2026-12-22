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
                <ProductGridSkeleton count={9} />
            </Container>
        </>
    );
}