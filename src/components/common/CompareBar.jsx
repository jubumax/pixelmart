"use client";

import Link from "next/link";
import { GitCompareArrows, X } from "lucide-react";
import { useCompare } from "@/components/providers/CompareProvider";
import { buttonVariants } from "@/components/ui/button";

export default function CompareBar() {
    const { items, max, removeCompare, clearCompare } = useCompare();

    if (items.length === 0) return null;

    const idsQuery = items.map((item) => item.id).join(",");

    return (
        <div className="fixed inset-x-0 bottom-4 z-40 mx-auto max-w-2xl px-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-foreground/15 bg-foreground p-3 text-background shadow-soft">
                <div className="flex items-center gap-2 overflow-x-auto">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-background/10 px-2.5 py-1.5 font-mono text-xs uppercase tracking-wider">
                        <GitCompareArrows className="size-3.5 text-primary" />
                        {items.length}/{max}
                    </span>

                    {items.map((item) => (
                        <div
                            key={item.id}
                            className="flex items-center gap-2 rounded-lg bg-background/10 py-1 pl-1 pr-2 text-xs"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={item.thumbnail}
                                alt={item.name}
                                className="size-6 rounded object-cover"
                            />
                            <span className="max-w-24 truncate">{item.name}</span>
                            <button
                                type="button"
                                onClick={() => removeCompare(item.id)}
                                aria-label={`Remove ${item.name} from compare`}
                                className="text-background/60 transition-colors hover:text-background"
                            >
                                <X className="size-3.5" />
                            </button>
                        </div>
                    ))}
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={clearCompare}
                        className="px-2 text-xs text-background/70 transition-colors hover:text-background"
                    >
                        Clear
                    </button>
                    <Link
                        href={`/compare?ids=${idsQuery}`}
                        className={buttonVariants({ size: "sm" })}
                    >
                        Compare
                    </Link>
                </div>
            </div>
        </div>
    );
}
