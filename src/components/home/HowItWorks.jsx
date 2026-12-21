import { CreditCard, Download, Search, Star } from "lucide-react";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import FadeIn from "@/components/motion/FadeIn";

const steps = [
    {
        icon: Search,
        title: "Browse and preview",
        text: "Search by category, price or rating, then check previews, file types and verified reviews.",
    },
    {
        icon: CreditCard,
        title: "Pay securely",
        text: "Check out with Stripe. Your order is confirmed on our server before anything unlocks.",
    },
    {
        icon: Download,
        title: "Download instantly",
        text: "Get your files from My Purchases right after payment, through private, time-limited links.",
    },
    {
        icon: Star,
        title: "Share your feedback",
        text: "Rate what you bought and help others decide. Only verified buyers can leave reviews.",
    },
];

export default function HowItWorks() {
    return (
        <section
            id="how-it-works"
            className="section-y scroll-mt-20 border-y bg-muted/60"
        >
            <Container>
                <SectionHeading
                    align="center"
                    eyebrow="How it works"
                    title="From browsing to downloading in four steps"
                />

                <FadeIn className="mt-14">
                    <ol className="relative grid gap-12 md:grid-cols-4 md:gap-6">
                        <span
                            aria-hidden="true"
                            className="absolute left-[12.5%] right-[12.5%] top-6 hidden border-t-2 border-dashed border-border md:block"
                        />
                        {steps.map(({ icon: Icon, title, text }, index) => (
                            <li
                                key={title}
                                className="relative flex flex-col items-center text-center"
                            >
                                <span className="relative z-10 flex size-12 items-center justify-center rounded-full border-2 border-foreground bg-card font-heading text-lg font-semibold">
                                    {index + 1}
                                </span>
                                <Icon
                                    className="mt-5 size-6 text-primary-ink"
                                    aria-hidden="true"
                                />
                                <h3 className="mt-3 font-heading text-lg font-semibold">
                                    {title}
                                </h3>
                                <p className="mt-2 max-w-[16rem] text-sm leading-relaxed text-muted-foreground">
                                    {text}
                                </p>
                            </li>
                        ))}
                    </ol>
                </FadeIn>
            </Container>
        </section>
    );
}