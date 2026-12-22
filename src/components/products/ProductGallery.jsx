"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export default function ProductGallery({ thumbnail, previewImages = [], name }) {
    const images = [thumbnail, ...previewImages.filter((img) => img && img !== thumbnail)];
    const [active, setActive] = useState(0);

    return (
        <div className="space-y-3">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={images[active] || thumbnail}
                    alt={name}
                    className="size-full object-cover"
                />
            </div>

            {images.length > 1 && (
                <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
                    {images.map((src, idx) => (
                        <button
                            key={`${src}-${idx}`}
                            type="button"
                            onClick={() => setActive(idx)}
                            aria-label={`View image ${idx + 1}`}
                            className={cn(
                                "aspect-[4/3] overflow-hidden rounded-xl border-2 bg-muted transition-all",
                                active === idx
                                    ? "border-primary ring-2 ring-primary/20"
                                    : "border-transparent opacity-70 hover:opacity-100"
                            )}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={src}
                                alt={`${name} preview ${idx + 1}`}
                                className="size-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
