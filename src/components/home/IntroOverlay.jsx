import ProgressPill from "@/components/home/ProgressPill";
import { cn } from "@/lib/utils";
import SlowNote from "@/components/home/SlowNote";

export const INTRO_TEXT = "Multi-vendor marketplace for digital assets";

export default function IntroOverlay({ pct, leaving = false, text = INTRO_TEXT }) {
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
                        "relative transition-all duration-500 ease-out",
                        leaving && "-translate-y-3 scale-95 opacity-0"
                    )}
                >
                    <ProgressPill text={text} pct={pct} size="lg" />
                    <SlowNote />
                </div>
            </div>
        </>
    );
}
