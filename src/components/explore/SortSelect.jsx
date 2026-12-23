"use client";

import { useRouter } from "next/navigation";
import { buildExploreUrl } from "@/lib/productQuery";
import { Select } from "@/components/ui/select";

const OPTIONS = [
    { value: "newest", label: "Recently added" },
    { value: "price-asc", label: "Price: Low to High" },
    { value: "price-desc", label: "Price: High to Low" },
    { value: "popular", label: "Best selling" },
];

export default function SortSelect({ params }) {
    const router = useRouter();
    const current = params.sort ?? "newest";

    const handleChange = (e) => {
        const next = e.target.value;

        router.push(
            buildExploreUrl(params, { sort: next === "newest" ? "" : next })
        );
    };

    return (
        <label className="inline-flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Sort by</span>
            <Select
                value={current}
                onChange={handleChange}
                className="h-10 rounded-lg border bg-card px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
                {OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </Select>
        </label>
    );
}