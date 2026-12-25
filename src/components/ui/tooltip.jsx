"use client";

import { useState } from "react";
import { createPortal } from "react-dom";

export function Tip({ label, children, wide = false, className = "inline-flex" }) {
    const [pos, setPos] = useState(null);

    const show = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const below = r.top < (wide ? 220 : 48);
        const center = r.left + r.width / 2;
        const half = 168;
        const x = wide
            ? Math.min(Math.max(center, half + 8), window.innerWidth - half - 8)
            : center;
        setPos({
            x,
            y: below ? r.bottom + 8 : r.top - 8,
            below,
        });
    };
    const hide = () => setPos(null);

    return (
        <span
            className={className}
            onMouseEnter={show}
            onMouseLeave={hide}
            onFocus={show}
            onBlur={hide}
        >
            {children}
            {pos &&
                createPortal(
                    <span
                        role="tooltip"
                        style={{ left: pos.x, top: pos.y }}
                        className={`pointer-events-none fixed z-[100] -translate-x-1/2 rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background shadow-lg animate-in fade-in-0 zoom-in-95 duration-100 ${wide
                                ? "w-80 max-w-[calc(100vw-1rem)] whitespace-pre-line break-words px-3 py-2 text-left leading-relaxed"
                                : "whitespace-nowrap"
                            } ${pos.below ? "" : "-translate-y-full"}`}
                    >
                        {label}
                    </span>,
                    document.body
                )}
        </span>
    );
}