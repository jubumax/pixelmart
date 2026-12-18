"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function SearchBar({
    defaultValue = "",
    extraParams = {},
    placeholder = "Search by name, creator, software or file type",
    className,
}) {
    const router = useRouter();
    const [value, setValue] = useState(defaultValue);

    const handleSubmit = (e) => {
        e.preventDefault();

        const params = new URLSearchParams();
        Object.entries(extraParams).forEach(([key, val]) => {
            if (val && key !== "search" && key !== "page") params.set(key, val);
        });

        const keyword = value.trim();
        if (keyword) params.set("search", keyword);

        const query = params.toString();
        router.push(query ? `/explore?${query}` : "/explore");
    };

    return (
        <form
            onSubmit={handleSubmit}
            role="search"
            className={cn(
                "flex items-center gap-1.5 rounded-2xl border bg-card p-1.5 shadow-soft transition-shadow focus-within:ring-2 focus-within:ring-ring/40",
                className
            )}
        >
            <Search
                className="ml-3 size-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
            />
            <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={placeholder}
                aria-label="Search products"
                className="h-12 min-w-0 flex-1 bg-transparent px-2 text-base outline-none placeholder:text-muted-foreground"
            />
            {value && (
                <button
                    type="button"
                    onClick={() => setValue("")}
                    aria-label="Clear search"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                    <X className="size-4" />
                </button>
            )}
            <Button type="submit" size="lg" className="shrink-0">
                <Search className="size-4 sm:hidden" />
                <span className="hidden sm:inline">Search</span>
            </Button>
        </form>
    );
}