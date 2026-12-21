import { Suspense } from "react";
import FeaturedProducts, {
  FeaturedProductsSkeleton,
} from "@/components/home/FeaturedProducts";
import Hero from "@/components/home/Hero";

export default function Home() {
  return (
    <>
      <Hero />

      <Suspense fallback={<FeaturedProductsSkeleton />}>
        <FeaturedProducts />
      </Suspense>
    </>
  );
}