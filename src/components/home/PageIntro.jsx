"use client";

import { useEffect, useState } from "react";
import ProgressPill from "@/components/home/ProgressPill";
import { cn } from "@/lib/utils";

let played = false;

const DURATION = 1400;                      // how long the bar takes to reach 100%
const HOLD = 250;                           // short pause at 100%
const FADE = 800;                           // how long the blur takes to clear

export default function PageIntro({ text = "Multi-vendor marketplace for digital assets" }) {
    const [phase, setPhase] = useState(() => (played ? "gone" : "loading"));
    const [pct, setPct] = useState(0);

    useEffect(() => {
        if (phase === "gone") return;

        // people who turned animations off skip the intro
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            played = true;

            // set state on the next frame, not synchronously inside the effect
            const id = requestAnimationFrame(() => setPhase("gone"));
            return () => cancelAnimationFrame(id);
        }

        let raf;
        let leaveTimer;
        let goneTimer;
        const start = performance.now();

        const tick = (now) => {
            const t = Math.min((now - start) / DURATION, 1);
            setPct(Math.round((1 - Math.pow(1 - t, 3)) * 100));
            if (t < 1) {
                raf = requestAnimationFrame(tick);
            } else {
                played = true;
                leaveTimer = setTimeout(() => setPhase("leaving"), HOLD);
                goneTimer = setTimeout(() => setPhase("gone"), HOLD + FADE);
            }
        };
        raf = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(raf);
            clearTimeout(leaveTimer);
            clearTimeout(goneTimer);

        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


    // lock scrolling only while the intro is on screen
    useEffect(() => {
        if (phase === "gone") return;
        const html = document.documentElement;
        const previous = html.style.overflow;
        html.style.overflow = "hidden";

        return () => {
            html.style.overflow = previous;
        };
    }, [phase]);


    if (phase === "gone") return null;
    const leaving = phase === "leaving";

    return (
        <>
            {/* if JavaScript is off, never block the page */}
            <noscript>
                <style>{"#page-intro{display:none}"}</style>
            </noscript>

            <div
                id="page-intro"
                className={cn(
                    "fixed inset-0 z-100 flex items-center justify-center bg-background/55 backdrop-blur-xl",
                    "transition-[opacity,backdrop-filter,background-color] duration-700 ease-out",
                    leaving && "pointer-events-none bg-background/0 opacity-0 backdrop-blur-none"
                )}
            >
                <div
                    className={cn(
                        "transition-all duration-500 ease-out",
                        leaving && "-translate-y-3 scale-95 opacity-0"
                    )}
                >
                    <ProgressPill text={text} pct={pct} size="lg" />
                </div>
            </div>
        </>
    );
}