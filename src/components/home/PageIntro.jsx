"use client";

import { useEffect, useState } from "react";
import IntroOverlay from "@/components/home/IntroOverlay";
import { useIntroProgress } from "@/hooks/useIntroProgress";
import { intro } from "@/lib/intro";

const HOLD = 250;                           // short pause at 100%
const FADE = 800;                           // how long the blur takes to clear

export default function PageIntro() {
    const [phase, setPhase] = useState(() =>
        typeof window === "undefined" || (intro.hardLoad && !intro.played)
            ? "loading"
            : "gone"
    );
    const pct = useIntroProgress(phase === "loading");

    // people who turned animations off skip the intro
    useEffect(() => {
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        intro.played = true;
        // set state on the next frame, not synchronously inside the effect
        const id = requestAnimationFrame(() => setPhase("gone"));
        return () => cancelAnimationFrame(id);
    }, []);

    // bar is full: hold a moment, then start clearing the blur
    useEffect(() => {
        if (phase !== "loading" || pct < 100) return;
        intro.played = true;
        const id = setTimeout(() => setPhase("leaving"), HOLD);
        return () => clearTimeout(id);
    }, [pct, phase]);

    // blur is clearing: remove the overlay when it has faded
    useEffect(() => {
        if (phase !== "leaving") return;
        const id = setTimeout(() => setPhase("gone"), FADE);
        return () => clearTimeout(id);
    }, [phase]);

    // lock scrolling only while the overlay is on screen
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
    return <IntroOverlay pct={pct} leaving={phase === "leaving"} />;
}
