"use client";

import { useEffect, useState } from "react";
import { intro } from "@/lib/intro";

const MIN_MS = 1500;                                    // a real load never shows faster than this

export function useIntroProgress(enabled = true) {
    const [pct, setPct] = useState(() => Math.round(intro.pct));

    useEffect(() => {
        if (!enabled) return;

        const hard = intro.hardLoad && !intro.played;
        const mountedAt = performance.now();
        if (!hard) intro.pct = 0;                       // moving inside the site: start from zero
        let raf;

        const tick = () => {
            const now = performance.now();              // time since the page started loading
            let target;

            if (hard) {
                // 1. time: reaches 100 only after MIN_MS
                const t = Math.min(now / MIN_MS, 1);
                const byTime = (1 - Math.pow(1 - t, 3)) * 100;

                // 2. real loading: the browser tells us how far the page is
                const state = document.readyState;
                const creep = Math.min(10, (now / 1000) * 2);           // keeps moving a little on slow nets
                const cap =
                    state === "complete"
                        ? 100
                        : Math.min((state === "interactive" ? 85 : 55) + creep, 97);

                target = Math.min(byTime, cap);
            } else {
                // no real signal here: move like a loading bar, never finish by itself
                target = 90 * (1 - Math.exp(-(now - mountedAt) / 900));
            }

            intro.pct += (target - intro.pct) * 0.12;
            if (Math.abs(target - intro.pct) < 0.4) intro.pct = target;
            setPct(Math.round(intro.pct));

            if (intro.pct < 100) raf = requestAnimationFrame(tick);
        };

        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [enabled]);

    return pct;
}
