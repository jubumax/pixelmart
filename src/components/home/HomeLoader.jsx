"use client";

import IntroOverlay from "@/components/home/IntroOverlay";
import { useIntroProgress } from "@/hooks/useIntroProgress";

// Replaces the "Home is loading…" spinner

export default function HomeLoader() {
    const pct = useIntroProgress();
    return <IntroOverlay pct={pct} />;
}
