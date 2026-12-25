"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FILE_TYPES } from "@/constants/fileTypes";
import { buildExploreUrl } from "@/lib/productQuery";
import { cn } from "@/lib/utils";

const RATING_OPTIONS = [
    { value: "", label: "Any rating" },
    { value: "4.5", label: "4.5 & up" },
    { value: "4", label: "4.0 & up" },
    { value: "3", label: "3.0 & up" },
];

const FILTER_KEYS = ["category", "minPrice", "maxPrice", "rating", "fileType"];
const CLEARED = Object.fromEntries(FILTER_KEYS.map((key) => [key, ""]));

function Group({ legend, children }) {
    return (
        <fieldset className="space-y-3">
            <legend className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {legend}
            </legend>
            {children}
        </fieldset>
    );
}

export default function ExploreFilters({ params, categories = [] }) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [error, setError] = useState("");
    const [values, setValues] = useState(() =>
        Object.fromEntries(FILTER_KEYS.map((key) => [key, params[key] ?? ""]))
    );

    const activeCount = FILTER_KEYS.filter((key) => params[key]).length;
    const set = (key, value) => setValues((prev) => ({ ...prev, [key]: value }));
    const selectedTypes = values.fileType ? values.fileType.split(",") : [];
    const toggleType = (type) => {
        const next = selectedTypes.includes(type)
            ? selectedTypes.filter((t) => t !== type)
            : [...selectedTypes, type];
        set("fileType", next.join(","));
    };

    const handleApply = (e) => {
        e.preventDefault();

        const min = values.minPrice.trim() === "" ? null : Number(values.minPrice);
        const max = values.maxPrice.trim() === "" ? null : Number(values.maxPrice);
        const invalid = (n) => n !== null && (!Number.isFinite(n) || n < 0);

        if (invalid(min) || invalid(max)) {
            setError("Enter valid prices (0 or more).");
            return;
        }
        if (min !== null && max !== null && min > max) {
            setError("Minimum price cannot be higher than the maximum.");
            return;
        }

        setError("");
        router.push(buildExploreUrl(params, values));
        setOpen(false);
    };

    return (
        <aside className="lg:top-24 lg:self-start">
            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-controls="filters-panel"
                className="flex w-full items-center justify-between rounded-xl border bg-card px-4 py-3 text-sm font-medium lg:hidden"
            >
                <span className="inline-flex items-center gap-2">
                    <SlidersHorizontal className="size-4" aria-hidden="true" />
                    Filters
                    {activeCount > 0 && (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                            {activeCount}
                        </span>
                    )}
                </span>

                <ChevronDown
                    className={cn("size-4 transition-transform", open && "rotate-180")}
                    aria-hidden="true"
                />
            </button>

            <form
                id="filters-panel"
                onSubmit={handleApply}
                noValidate
                className={cn(
                    "mt-3 space-y-6 rounded-2xl border bg-card p-5 lg:mt-0 lg:block",
                    open ? "block" : "hidden"
                )}
            >
                {categories.length > 0 && (
                    <Group legend="Category">
                        <div className="space-y-2">
                            {[{ slug: "", name: "All categories" }, ...categories].map(
                                (category) => (
                                    <label
                                        key={category.slug || "all"}
                                        className="flex cursor-pointer items-center gap-2.5 text-sm"
                                    >
                                        <input
                                            type="radio"
                                            name="category"
                                            value={category.slug}
                                            checked={values.category === category.slug}
                                            onChange={() => set("category", category.slug)}
                                            className="size-4 accent-primary"
                                        />
                                        {category.name}
                                    </label>
                                )
                            )}
                        </div>
                    </Group>
                )}

                <Group legend="Price (USD)">
                    <div className="flex items-center gap-2">
                        <Input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="0.01"
                            placeholder="Min"
                            aria-label="Minimum price"
                            value={values.minPrice}
                            onChange={(e) => set("minPrice", e.target.value)}
                        />

                        <span className="text-muted-foreground" aria-hidden="true">
                            –
                        </span>

                        <Input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="0.01"
                            placeholder="Max"
                            aria-label="Maximum price"
                            value={values.maxPrice}
                            onChange={(e) => set("maxPrice", e.target.value)}
                        />
                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}
                </Group>

                <Group legend="Minimum rating">
                    <div className="space-y-2">
                        {RATING_OPTIONS.map((option) => (
                            <label
                                key={option.value || "any"}
                                className="flex cursor-pointer items-center gap-2.5 text-sm"
                            >
                                <input
                                    type="radio"
                                    name="rating"
                                    value={option.value}
                                    checked={values.rating === option.value}
                                    onChange={() => set("rating", option.value)}
                                    className="size-4 accent-primary"
                                />
                                {option.label}
                            </label>
                        ))}
                    </div>
                </Group>

                <Group legend="File type">
                    <div className="flex flex-wrap gap-2">
                        {FILE_TYPES.map((type) => {
                            const selected = selectedTypes.includes(type);

                            return (
                                <button
                                    key={type}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => toggleType(type)}
                                    className={cn(
                                        "rounded-md border px-2.5 py-1 font-mono text-xs font-semibold tracking-wider transition-colors",
                                        selected
                                            ? "border-foreground bg-foreground text-background"
                                            : "bg-card hover:border-foreground"
                                    )}
                                >
                                    {type}
                                </button>
                            );
                        })}
                    </div>
                </Group>

                <div className="flex items-center gap-3 border-t pt-5">
                    <Button type="submit" className="flex-1">
                        Apply filters
                    </Button>

                    <Link
                        href={buildExploreUrl(params, CLEARED)}
                        className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                        Reset
                    </Link>
                </div>
            </form>
        </aside>
    );
}