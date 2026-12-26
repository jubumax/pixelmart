import { Suspense } from "react";
import BecomeSellerCTA from "@/components/home/BecomeSellerCTA";
import CustomerReviews, {
    CustomerReviewsSkeleton,
} from "@/components/home/CustomerReviews";
import FeaturedCreators, {
    FeaturedCreatorsSkeleton,
} from "@/components/home/FeaturedCreators";
import FeaturedProducts, {
    FeaturedProductsSkeleton,
} from "@/components/home/FeaturedProducts";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import RecentlyAdded, {
    RecentlyAddedSkeleton,
} from "@/components/home/RecentlyAdded";
import TrendingProducts, {
    TrendingProductsSkeleton,
} from "@/components/home/TrendingProducts";
import WhyChoose from "@/components/home/WhyChoose";
import PageIntro from "@/components/home/PageIntro";

export default function Home() {
    return (
        <>
            <PageIntro />
            <Hero />

            <Suspense fallback={<FeaturedProductsSkeleton />}>
                <FeaturedProducts />
            </Suspense>

            <Suspense fallback={<TrendingProductsSkeleton />}>
                <TrendingProducts />
            </Suspense>

            <Suspense fallback={<RecentlyAddedSkeleton />}>
                <RecentlyAdded />
            </Suspense>

            <Suspense fallback={<FeaturedCreatorsSkeleton />}>
                <FeaturedCreators />
            </Suspense>

            <WhyChoose />

            <Suspense fallback={<CustomerReviewsSkeleton />}>
                <CustomerReviews />
            </Suspense>

            <HowItWorks />
            <BecomeSellerCTA />
        </>
    );
}
