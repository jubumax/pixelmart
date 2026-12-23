"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const SIZE_CLASSES = {
    sm: "size-9 text-sm",
    md: "size-11 text-base",
    lg: "size-16 text-xl",
};

export default function UserAvatar({ user, size = "sm", className }) {
    const [failed, setFailed] = useState(false);
    const initial = (user?.name || user?.email || "?")
        .trim()
        .charAt(0)
        .toUpperCase();

    const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.sm;

    if (user?.image && !failed) {
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
                src={user.image}
                alt={user.name || "User"}
                onError={() => setFailed(true)}
                className={cn(
                    "shrink-0 rounded-full border object-cover",
                    sizeClass,
                    className
                )}
            />
        );
    }

    return (
        <span
            className={cn(
                "flex shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-secondary-foreground",
                sizeClass,
                className
            )}
        >
            {initial}
        </span>
    );
}
