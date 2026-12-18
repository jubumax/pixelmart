"use client";

import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ErrorState({
    title = "Something went wrong",
    message = "An unexpected error occurred. Please try again in a moment.",
    onRetry,
    className,
}) {
    return (
        <div
            className={cn(
                "flex min-h-[50vh] flex-col items-center justify-center px-4 text-center",
                className
            )}
        >
            <span className="mb-6 flex size-14 items-center justify-center rounded-2xl border bg-card shadow-soft">
                <TriangleAlert className="size-6 text-destructive" />
            </span>

            <h2 className="heading-section">{title}</h2>
            <p className="mt-3 max-w-md text-muted-foreground">{message}</p>
            
            <div className="mt-8 flex flex-wrap justify-center gap-3">
                {onRetry && (
                    <Button onClick={onRetry}>
                        <RotateCcw className="size-4" /> Try again
                    </Button>
                )}
                <Link href="/" className={buttonVariants({ variant: "outline" })}>
                    Back to home
                </Link>
            </div>
        </div>
    );
}