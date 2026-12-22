import Link from "next/link";
import { ShieldCheck, Sparkles, Store, Zap } from "lucide-react";
import Container from "@/components/common/Container";
import { buttonVariants } from "@/components/ui/button";

export const metadata = {
    title: "About — PixelMart",
    description: "Learn about PixelMart, a curated multi-vendor marketplace for digital creators and builders.",
};

const values = [
    {
        icon: ShieldCheck,
        title: "Reviewed for quality",
        text: "Every listing is moderated by our admin team before going live, keeping spam and broken files off the marketplace.",
    },
    {
        icon: Zap,
        title: "Instant private downloads",
        text: "Purchased files are stored securely in private object storage and served through short-lived signed download links.",
    },
    {
        icon: Store,
        title: "Fair creator split",
        text: "Independent creators keep 90% of every verified sale while PixelMart charges a transparent 10% platform fee.",
    },
    {
        icon: Sparkles,
        title: "AI-assisted discovery",
        text: "Describe what you’re building in plain English and our Gemini-powered finder recommends matching digital assets.",
    },
];

export default function AboutPage() {
    return (
        <section className="py-12 md:py-16">
            <Container className="max-w-5xl">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                    About PixelMart
                </p>
                <h1 className="mt-2 heading-display">
                    Built for independent creators and the teams who ship with their work.
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
                    PixelMart brings together website templates, UI kits, source-code starters, graphics, illustrations, and e-books in one calm, trustworthy marketplace — with verified checkout, genuine buyer reviews, and zero clutter.
                </p>

                <div className="mt-12 grid gap-6 sm:grid-cols-2">
                    {values.map(({ icon: Icon, title, text }) => (
                        <article key={title} className="rounded-2xl border bg-card p-6">
                            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/15 text-primary-ink">
                                <Icon className="size-5" />
                            </div>
                            <h2 className="mt-4 font-heading text-xl font-semibold">
                                {title}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                {text}
                            </p>
                        </article>
                    ))}
                </div>

                <div className="mt-12 flex flex-wrap gap-3">
                    <Link href="/explore" className={buttonVariants({ size: "lg" })}>
                        Explore Products
                    </Link>
                    <Link
                        href="/become-seller"
                        className={buttonVariants({ variant: "outline", size: "lg" })}
                    >
                        Become a Seller
                    </Link>
                </div>
            </Container>
        </section>
    );
}
