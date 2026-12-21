import { Suspense } from "react";
import FeaturedCreators, {
  FeaturedCreatorsSkeleton,
} from "@/components/home/FeaturedCreators";
import FeaturedProducts, {
  FeaturedProductsSkeleton,
} from "@/components/home/FeaturedProducts";
import Hero from "@/components/home/Hero";
import TrendingProducts, {
  TrendingProductsSkeleton,
} from "@/components/home/TrendingProducts";

export default function Home() {
  return (
    <>
      <Hero />

      {/* In different Suspense (brings data together) because it shows first which created earlier. */}
      <Suspense fallback={<FeaturedProductsSkeleton />}>
        <FeaturedProducts />
      </Suspense>

      <Suspense fallback={<TrendingProductsSkeleton />}>
        <TrendingProducts />
      </Suspense>

      <Suspense fallback={<FeaturedCreatorsSkeleton />}>
        <FeaturedCreators />
      </Suspense>
    </>
  );
}