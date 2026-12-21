import { Suspense } from "react";
import BecomeSellerCTA from "@/components/home/BecomeSellerCTA";
import FeaturedCreators, {
  FeaturedCreatorsSkeleton,
} from "@/components/home/FeaturedCreators";
import FeaturedProducts, {
  FeaturedProductsSkeleton,
} from "@/components/home/FeaturedProducts";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import TrendingProducts, {
  TrendingProductsSkeleton,
} from "@/components/home/TrendingProducts";
import WhyChoose from "@/components/home/WhyChoose";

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

      <WhyChoose />
      <HowItWorks />
      <BecomeSellerCTA />
    </>
  );
}