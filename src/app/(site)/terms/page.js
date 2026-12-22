import Container from "@/components/common/Container";

export const metadata = {
    title: "Terms & Conditions — PixelMart",
};

const sections = [
    {
        title: "1. Accounts & roles",
        body: "New accounts are assigned the Buyer role by default. Users may apply to become Sellers via the Become a Seller workflow; Seller privileges require explicit Admin approval.",
    },
    {
        title: "2. Digital products & licensing",
        body: "Sellers retain ownership of their original assets and grant buyers a non-exclusive license to download and use purchased files according to the listing terms. Sellers may not upload plagiarized, malicious, or unlicensed files.",
    },
    {
        title: "3. Commission & pricing",
        body: "All prices and discounts are validated on the server during checkout. On each verified paid order, PixelMart deducts a 10% platform commission and credits 90% as estimated Seller earnings.",
    },
    {
        title: "4. Moderation & account safety",
        body: "Admins review new product submissions before publication and may reject listings or remove violating reviews with documented reasons. Accounts violating platform rules may be blocked.",
    },
    {
        title: "5. Payments & refunds",
        body: "All payments are verified via Stripe before download access is granted. Because digital files are delivered instantaneously, please review product details and previews carefully before purchasing.",
    },
];

export default function TermsPage() {
    return (
        <section className="py-12 md:py-16">
            <Container className="max-w-3xl">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                    Legal
                </p>
                <h1 className="mt-2 heading-section">Terms & Conditions</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    Last updated: December 2026
                </p>

                <div className="mt-8 space-y-6 rounded-2xl border bg-card p-6 md:p-8">
                    {sections.map((section) => (
                        <div key={section.title}>
                            <h2 className="font-heading text-lg font-semibold">
                                {section.title}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                {section.body}
                            </p>
                        </div>
                    ))}
                </div>
            </Container>
        </section>
    );
}
