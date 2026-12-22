"use client";

import { useState } from "react";
import { AlertCircle, Loader2, Sparkles } from "lucide-react";
import Container from "@/components/common/Container";
import ProductCard from "@/components/products/ProductCard";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

const PROMPT_SUGGESTIONS = [
    "Next.js SaaS dashboard starter kit under $50",
    "Minimal Figma UI kit for a mobile banking app",
    "Vector illustration pack for a landing page",
    "E-book or guide for learning system design",
];

export default function AiAssistantPage() {
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);

    const runSearch = async (text) => {
        const prompt = (text ?? query).trim();
        if (prompt.length < 3) {
            setError("Please describe what you need in at least 3 characters.");
            return;
        }
        setQuery(prompt);
        setError("");
        setLoading(true);
        try {
            const data = await apiFetch("/ai/recommendations", {
                method: "POST",
                body: { query: prompt },
            });
            setResult(data);
        } catch (err) {
            setResult(null);
            setError(
                err.message ||
                    "Could not generate recommendations right now. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        runSearch();
    };

    return (
        <section className="py-12 md:py-16">
            <Container>
                <div className="mx-auto max-w-3xl text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-ink">
                        <Sparkles className="size-3.5" />
                        AI-Powered Discovery
                    </span>
                    <h1 className="mt-4 heading-section">
                        Describe your project. We’ll pick the right assets.
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        Tell our Gemini-powered assistant what you’re building, your preferred file format, or budget — and it will match you with approved digital products from PixelMart.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="mx-auto mt-8 max-w-3xl rounded-2xl border bg-card p-3 shadow-soft"
                >
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="e.g. Clean Figma portfolio template with dark mode..."
                            maxLength={300}
                            className="h-12 flex-1 rounded-xl bg-transparent px-4 text-sm focus:outline-none"
                        />
                        <Button
                            type="submit"
                            size="lg"
                            className="h-12 px-6"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Thinking...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="size-4" />
                                    Recommend
                                </>
                            )}
                        </Button>
                    </div>
                </form>

                <div className="mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-2">
                    {PROMPT_SUGGESTIONS.map((chip) => (
                        <button
                            key={chip}
                            type="button"
                            disabled={loading}
                            onClick={() => runSearch(chip)}
                            className="rounded-full border bg-card px-3.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-foreground hover:text-foreground disabled:opacity-50"
                        >
                            {chip}
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="mx-auto mt-8 flex max-w-2xl items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                        <p>{error}</p>
                    </div>
                )}

                {loading && (
                    <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div
                                key={i}
                                className="h-80 animate-pulse rounded-2xl border bg-muted/60"
                            />
                        ))}
                    </div>
                )}

                {!loading && result && (
                    <div className="mt-12">
                        <div className="mx-auto max-w-3xl rounded-2xl border bg-card p-6">
                            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                                <Sparkles className="size-3.5 text-primary" />
                                AI Summary
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-foreground/90">
                                {result.summary}
                            </p>
                        </div>

                        {result.recommendations?.length > 0 && (
                            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                {result.recommendations.map(({ product, reason }) => (
                                    <div key={product.id} className="flex flex-col gap-2.5">
                                        <ProductCard product={product} />
                                        <p className="rounded-xl border bg-muted/50 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                                            <span className="font-semibold text-foreground">
                                                Why it fits:
                                            </span>{" "}
                                            {reason}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </Container>
        </section>
    );
}
