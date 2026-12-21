import { BadgeCheck, ShieldCheck, Store, Zap } from "lucide-react";
import SectionShell from "@/components/home/SectionShell";
import FadeIn from "@/components/motion/FadeIn";
import { cn } from "@/lib/utils";

const reasons = [
    {
        icon: ShieldCheck,
        title: "Secure purchases",
        text: "Payments are handled by Stripe, so your card details never touch our servers. Every order is verified before any file unlocks.",
    },
    {
        icon: Zap,
        title: "Instant downloads",
        text: "The moment your payment is confirmed, your files are ready in My Purchases. Download links are private and expire quickly.",
    },
    {
        icon: Store,
        title: "Creator-friendly tools",
        text: "Sellers get a dashboard for products, sales and earnings, and keep 90% of every sale with no upfront fees.",
    },
    {
        icon: BadgeCheck,
        title: "Transparent details",
        text: "See the file type, size, price, ratings and reviews from verified buyers before you decide to buy.",
    },
];

export default function WhyChoose() {
    return (
        <SectionShell
            eyebrow="Why PixelMart"
            title="Built for buyers and creators alike"
            description="A marketplace that keeps purchases safe, downloads simple and selling fair."
        >
            <FadeIn>
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {reasons.map(({ icon: Icon, title, text }, index) => (
                        <li
                            key={title}
                            className="group flex h-full flex-col rounded-2xl border bg-card p-6 transition-all duration-300 ease-soft hover:-translate-y-1 hover:shadow-soft"
                        >
                            <div className="flex items-center justify-between">
                                <span
                                    className={cn(
                                        "flex size-12 items-center justify-center rounded-xl",
                                        index % 2 === 0
                                            ? "bg-primary/15 text-primary-ink"
                                            : "bg-secondary/10 text-secondary"
                                    )}
                                >
                                    <Icon className="size-6" aria-hidden="true" />
                                </span>

                                <span
                                    aria-hidden="true"
                                    className="font-mono text-xs font-semibold tracking-widest text-muted-foreground"
                                >
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                            </div>

                            <h3 className="mt-6 font-heading text-lg font-semibold">{title}</h3>

                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                {text}
                            </p>
                        </li>
                    ))}
                </ul>
            </FadeIn>

        </SectionShell>
    );
}