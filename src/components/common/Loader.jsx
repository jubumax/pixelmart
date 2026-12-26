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
            {/* PixelMart logo mark, spinning -- the four logo parts spread out, turn and settle */}
            <span className="grid size-16 place-items-center" aria-hidden="true">
                <span className="pm-logo-loader">
                    <span />
                    <span />
                    <span />
                    <span />
                </span>
            </span>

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