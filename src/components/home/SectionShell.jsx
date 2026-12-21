import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import { cn } from "@/lib/utils";


export default function SectionShell({
    eyebrow,
    title,
    description,
    href,
    linkLabel = "View all",
    tone = "default",
    children,
}) {
    return (
        <section
            className={cn("section-y", tone === "muted" && "border-y bg-muted/60")}
        >
            <Container>
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <SectionHeading
                        eyebrow={eyebrow}
                        title={title}
                        description={description}
                    />

                    {href && (
                        <Link
                            href={href}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-ink underline-offset-4 hover:underline"
                        >
                            {linkLabel} <ArrowRight className="size-4" />
                        </Link>
                    )}
                </div>

                <div className="mt-10">{children}</div>
            </Container>
        </section>
    );
}