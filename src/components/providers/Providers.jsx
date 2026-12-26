"use client";

import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import CompareBar from "@/components/common/CompareBar";
import { CartProvider } from "@/components/providers/CartProvider";
import { CompareProvider } from "@/components/providers/CompareProvider";
import { WishlistProvider } from "@/components/providers/WishlistProvider";
import "@/lib/intro";

export default function Providers({ children }) {
    return (
        <MotionConfig reducedMotion="user">
            <CartProvider>
                <WishlistProvider>
                    <CompareProvider>
                        {children}
                        <CompareBar />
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
                    </CompareProvider>
                </WishlistProvider>
            </CartProvider>
        </MotionConfig>
    );
}
