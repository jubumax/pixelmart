import { cn } from "@/lib/utils";

// Only the four-square mark from the PixelMart logo (no link, no text)
export default function LogoMark({ className }) {
    return (
        <svg
            viewBox="0 0 28 28"
            aria-hidden="true"
            className={cn("shrink-0 overflow-visible", className)}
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
    );
}