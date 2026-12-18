"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export default function UserAvatar({ user, className }) {
  const [failed, setFailed] = useState(false);
  const initial = (user?.name || user?.email || "?")
    .trim()
    .charAt(0)
    .toUpperCase();

  if (user?.image && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt={user.name || "User"}
        onError={() => setFailed(true)}
        className={cn("size-9 rounded-full border object-cover", className)}
      />
    );
  }

  return (
    <span
      className={cn(
        "flex size-9 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground",
        className
      )}
    >
      {initial}
    </span>
  );
}