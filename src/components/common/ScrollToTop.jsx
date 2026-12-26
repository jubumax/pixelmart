"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Scrolls to the top whenever the page (path) changes.
export default function ScrollToTop() {
    const pathname = usePathname();
    const previous = useRef(pathname);
    const viaHistory = useRef(false);

    // remember when the change came from the browser's back/forward buttons
    useEffect(() => {
        const mark = () => {
            viaHistory.current = true;
        };
        window.addEventListener("popstate", mark);
        return () => window.removeEventListener("popstate", mark);
    }, []);

    useEffect(() => {
        if (previous.current === pathname) return;
        previous.current = pathname;

        if (viaHistory.current) {
            viaHistory.current = false;
            return;
        }
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, [pathname]);

    return null;
}