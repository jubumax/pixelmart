"use client";

import { useEffect, useState } from "react";

export default function HeroProgressBadge({ text, duration = 1400 }) {
    const [pct, setPct] = useState(0);

    useEffect(() => {
        let raf;
        const start = performance.now();
        const tick = (now) => {
            const t = Math.min((now - start) / duration, 1);
            setPct(Math.round((1 - Math.pow(1 - t, 3)) * 100));
            if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [duration]);

    return (
        <span
            role="progressbar"
            aria-label={text}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="relative inline-flex items-center gap-2 overflow-hidden rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground"
        >
            <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 bg-primary/20"
                style={{ width: `${pct}%` }}
            />
            <span className="relative size-1.5 rounded-full bg-primary" />
            <span className="relative">{text}</span>
            <span className="relative min-w-9 text-right font-mono tabular-nums text-foreground">
                {pct}%
            </span>
        </span>
    );
}
