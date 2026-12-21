import { CloudOff, Users } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import CreatorCard from "@/components/creators/CreatorCard";
import SectionShell from "@/components/home/SectionShell";
import FadeIn from "@/components/motion/FadeIn";
import { loadSafely } from "@/lib/safe";
import { getFeaturedCreators } from "@/services/creatorService";

const shell = {
    eyebrow: "Creators",
    title: "Meet the people behind the files",
    description:
        "Independent sellers with the most published products on PixelMart.",
};

const gridClass = "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6";

export function FeaturedCreatorsSkeleton() {
    return (
        <SectionShell {...shell}>
            <div className={gridClass} role="status" aria-label="Loading creators">
                {Array.from({ length: 6 }, (_, i) => (
                    <div
                        key={i}
                        className="h-60 animate-pulse rounded-2xl border bg-card"
                    />
                ))}
            </div>
        </SectionShell>
    );
}

export default async function FeaturedCreators() {
    const { data: creators, failed } = await loadSafely(
        () => getFeaturedCreators(6),
        "Featured creators"
    );

    if (failed) {
        return (
            <SectionShell {...shell}>
                <EmptyState
                    icon={CloudOff}
                    title="We could not load creators"
                    description="Please refresh the page in a moment."
                />
            </SectionShell>
        );
    }

    if (creators.length === 0) {
        return (
            <SectionShell {...shell}>
                <EmptyState
                    icon={Users}
                    title="No creators yet"
                    description="Sellers with approved products will be featured here."
                />
            </SectionShell>
        );
    }

    return (
        <SectionShell {...shell}>
            <FadeIn>
                <ul className={gridClass}>
                    {creators.map((creator) => (
                        <CreatorCard key={creator.id} creator={creator} />
                    ))}
                </ul>
            </FadeIn>
        </SectionShell>
    );
}