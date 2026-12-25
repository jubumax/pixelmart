"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export default function StarPicker({ value, onChange, size = "size-6", className }) {
    // which star the cursor is on right now (0 = cursor is not on the stars)
    const [hover, setHover] = useState(0);

    return (
        <div
            className={cn("flex items-center gap-1", className)}
            role="radiogroup"
            aria-label="Select rating"
            onMouseLeave={() => setHover(0)}
        >
            {[1, 2, 3, 4, 5].map((star) => {
                const selected = star <= value;
                // only stars beyond the saved rating get a hover outline preview
                const previewed = !selected && star <= hover;

                return (
                    <button
                        key={star}
                        type="button"
                        role="radio"
                        aria-checked={value === star}
                        aria-label={`${star} star${star > 1 ? "s" : ""}`}
                        onClick={() => onChange(star)}
                        onMouseEnter={() => setHover(star)}
                        onFocus={() => setHover(star)}
                        onBlur={() => setHover(0)}
                        className="rounded p-0.5 transition-transform hover:scale-110"
                    >
                        <Star
                            className={cn(
                                size,
                                "transition-colors",
                                selected && "fill-warning text-warning",
                                previewed && "text-warning",
                                !selected && !previewed && "text-border"
                            )}
                        />
                    </button>
                );
            })}
        </div>
    );
}