import Container from "@/components/common/Container";

export const metadata = {
    title: "Privacy Policy — PixelMart",
};

const sections = [
    {
        title: "1. Information we collect",
        body: "When you create a PixelMart account, we store your name, email address, profile photo URL, and optional contact details. Purchases store order metadata and transaction references — we never store raw card numbers on our servers.",
    },
    {
        title: "2. How we use your information",
        body: "We use your account data to authenticate sessions securely via Better Auth, verify product ownership for private downloads, process creator payouts, and prevent fraud or abuse.",
    },
    {
        title: "3. Payment & third-party services",
        body: "Payments are processed securely through Stripe. Digital product files are stored in private Supabase Storage buckets and served using expiring signed URLs. AI product recommendations send anonymized product catalog metadata and your query to the Google Gemini API.",
    },
    {
        title: "4. Security & access control",
        body: "All protected API endpoints verify signed JWT tokens and live database roles and account statuses. Blocked accounts lose access immediately.",
    },
    {
        title: "5. Contact",
        body: "For data requests or privacy questions, contact us via the Contact page.",
    },
];

export default function PrivacyPage() {
    return (
        <section className="py-12 md:py-16">
            <Container className="max-w-3xl">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                    Legal
                </p>
                <h1 className="mt-2 heading-section">Privacy Policy</h1>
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
