import Container from "@/components/common/Container";

export default function ExploreHeader({ children }) {
    return (
        <header className="border-b bg-muted/60">
            <Container className="py-12 sm:py-16">
                <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                    Explore
                </p>

                <h1 className="heading-section">Find your next digital asset</h1>

                <p className="mt-3 max-w-xl text-muted-foreground">
                    UI kits, templates, source code, graphics and more, all from verified
                    creators.
                </p>

                <div className="mt-8">{children}</div>
            </Container>
        </header>
    );
}