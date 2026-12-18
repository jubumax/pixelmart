"use client";

import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";

export default function Providers({ children }) {
    return (
        <MotionConfig reducedMotion="user">
            {children}
            <Toaster
                position="top-center"
                toastOptions={{
                    style: {
                        background: "var(--card)",
                        color: "var(--foreground)",
                        border: "1px solid var(--border)",
                        borderRadius: "12px",
                        boxShadow: "0 8px 24px -12px rgba(27, 26, 23, 0.18)",
                    },
                }}
            />
        </MotionConfig>
    );
}