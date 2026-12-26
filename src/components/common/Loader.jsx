"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { getPageName } from "@/lib/pageName";
import HomeLoader from "@/components/home/HomeLoader";

export default function Loader({ name, label, fullScreen = false, className }) {
    const pathname = usePathname();

    // the homepage shows the progress pill instead of the spinner
    if (pathname === "/" && name === undefined && label === undefined) {
        return <HomeLoader />;
    }

    const pageName = name ?? getPageName(pathname);

    return (
        <div
            role="status"
            aria-live="polite"
            className={cn(
                "flex flex-col items-center justify-center gap-5",
                fullScreen ? "min-h-screen" : "min-h-[50vh]",
                className
            )}
        >
            {/* PixelMart logo mark, spinning */}
            <svg
                width="48"
                height="48"
                viewBox="0 0 28 28"
                aria-hidden="true"
                className="motion-safe:animate-spin motion-reduce:animate-pulse [animation-duration:1.4s]"
            >
                <rect x="2" y="2" width="11" height="11" rx="3" className="fill-foreground" />
                <rect x="15" y="2" width="11" height="11" rx="3" className="fill-primary" />
                <rect x="2" y="15" width="11" height="11" rx="3" className="fill-secondary" />
                <rect
                    x="16"
                    y="16"
                    width="9"
                    height="9"
                    rx="2.5"
                    strokeWidth="2"
                    className="fill-none stroke-foreground"
                />
            </svg>

            <p className="text-sm text-muted-foreground">
                {label ?? (
                    <>
                        <span className="font-medium text-foreground">{pageName}</span> is
                        loading…
                    </>
                )}
            </p>
        </div>
    );
}