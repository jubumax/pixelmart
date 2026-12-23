"use client";

import { useState } from "react";
import { createPortal } from "react-dom";


export function Tip({ label, children }) {
    const [pos, setPos] = useState(null);

    const show = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const below = r.top < 48;
        setPos({
            x: r.left + r.width / 2,
            y: below ? r.bottom + 8 : r.top - 8,
            below,
        });
    };
    const hide = () => setPos(null);

    return (
        <span
            className="inline-flex"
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
                        className={`pointer-events-none fixed z-[100] -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background shadow-lg animate-in fade-in-0 zoom-in-95 duration-150 ${pos.below ? "" : "-translate-y-full"
                            }`}
                    >
                        {label}
                    </span>,
                    document.body
                )}
        </span>
    );
}