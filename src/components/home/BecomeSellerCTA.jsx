import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import Container from "@/components/common/Container";
import FileStamp from "@/components/common/FileStamp";
import FadeIn from "@/components/motion/FadeIn";
import { buttonVariants } from "@/components/ui/button";

const perks = [
    "Keep 90% of every sale",
    "Free to apply, no upfront fees",
    "Track sales and earnings in your dashboard",
];

const stampClass =
    "border-background/40 bg-transparent px-4 py-2 text-base text-background/70";

export default function BecomeSellerCTA() {
    return (
        <section className="section-y">
            <Container>
                <FadeIn>

                    <div className="relative overflow-hidden rounded-3xl bg-foreground px-6 py-14 text-background sm:px-12 sm:py-16">
                        <div
                            aria-hidden="true"
                            className="absolute right-12 top-1/2 hidden -translate-y-1/2 flex-col items-start gap-5 lg:flex"
                        >
                            <FileStamp type="FIG" className={`${stampClass} -rotate-6`} />
                            <FileStamp type="ZIP" className={`${stampClass} ml-10 rotate-3`} />
                            <FileStamp type="PSD" className={`${stampClass} -rotate-3`} />
                        </div>

                        <div className="relative max-w-xl">
                            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                                Sell on PixelMart
                            </p>

                            <h2 className="heading-section mt-3 text-background">
                                Turn your files into a steady income.
                            </h2>

                            <p className="mt-4 leading-relaxed text-background/70">
                                Apply once, publish your products after a quick review, and
                                start earning from every download.
                            </p>

                            <ul className="mt-6 space-y-2.5">
                                {perks.map((perk) => (
                                    <li key={perk} className="flex items-center gap-2.5 text-sm">
                                        <Check
                                            className="size-4 shrink-0 text-primary"
                                            aria-hidden="true"
                                        />
                                        {perk}
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <Link
                                    href="/become-seller"
                                    className={buttonVariants({ size: "lg" })}
                                >
                                    Become a Seller <ArrowRight className="size-4" />
                                </Link>

                                <a
                                    href="#how-it-works"
                                    className="inline-flex h-10 items-center rounded-lg border border-background/30 px-5 text-sm font-medium text-background transition-colors hover:bg-background/10"
                                >
                                    How it works
                                </a>
                            </div>
                        </div>
                    </div>

                </FadeIn>
            </Container>
        </section>
    );
}