import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Container from "@/components/common/Container";
import SearchBar from "@/components/common/SearchBar";
import HeroVisual from "@/components/home/HeroVisual";
import { buttonVariants } from "@/components/ui/button";
import { popularSearches } from "@/constants/siteContent";

export default function Hero() {
    return (
        <section className="relative isolate overflow-hidden">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
            />

            <Container className="grid items-center gap-12 py-14 lg:grid-cols-[1fr_auto] lg:gap-10 lg:py-20">
                <div>
                    <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
                        <span className="size-1.5 rounded-full bg-primary" />
                        Multi-vendor marketplace for digital assets
                    </span>

                    <h1 className="heading-display mt-6">
                        Discover digital assets{" "}
                        <span className="relative inline-block">
                            crafted
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 200 12"
                                preserveAspectRatio="none"
                                className="absolute -bottom-2 left-0 h-3 w-full text-primary"
                            >
                                <path
                                    d="M2 8 C 50 2, 120 12, 198 4"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </span>{" "}
                        by independent creators.
                    </h1>

                    <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
                        UI kits, templates, source code, fonts and illustrations from
                        verified sellers. Buy once, download instantly, and ship faster.
                    </p>

                    <SearchBar className="mt-8 max-w-xl" />

                    <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                        <span className="text-muted-foreground">Popular:</span>
                        {popularSearches.map((term) => (
                            <Link
                                key={term}
                                href={`/explore?search=${encodeURIComponent(term)}`}
                                className="rounded-full border bg-card px-3 py-1 text-xs font-medium transition-colors hover:border-foreground"
                            >
                                {term}
                            </Link>
                        ))}
                    </div>

                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link href="/explore" className={buttonVariants({ size: "lg" })}>
                            Explore Products <ArrowRight className="size-4" />
                        </Link>
                        <Link
                            href="/become-seller"
                            className={buttonVariants({ size: "lg", variant: "outline" })}
                        >
                            Start selling
                        </Link>
                    </div>
                </div>

                <HeroVisual />
            </Container>
        </section>
    );
}