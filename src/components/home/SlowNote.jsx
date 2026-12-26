"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { intro } from "@/lib/intro";

const SLOW_AFTER = 4000;                            // show the note after 4 seconds

export default function SlowNote() {
    const [slow, setSlow] = useState(false);

    useEffect(() => {
        const waited = intro.hardLoad && !intro.played ? performance.now() : 0;
        const id = setTimeout(() => setSlow(true), Math.max(SLOW_AFTER - waited, 0));

        return () => clearTimeout(id);
    }, []);

    return (
        <p
            role="status"
            aria-live="polite"
            aria-hidden={!slow}
            className={cn(
                "absolute left-1/2 top-full mt-4 w-max max-w-[85vw] -translate-x-1/2 text-center text-sm text-muted-foreground",
                "transition-opacity duration-500",
                slow ? "opacity-100" : "opacity-0"
            )}
        >
            {/* connected to globals.css -- soft blinking for the slow-network note (this part) */}

            {/* <span className={slow ? "pm-beep" : undefined}> */}
                Taking longer than usual, your network looks slow. Hang tight, we&apos;re still loading…
            {/* </span> */}
        </p>
    );
}