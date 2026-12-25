import Link from "next/link";
import { X } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { buildExploreUrl } from "@/lib/productQuery";

const money = (text) =>
    Number.isFinite(Number(text)) ? formatPrice(Number(text)) : text;

export default function ActiveFilters({ params, categories = [] }) {
    const chips = [];

    if (params.category) {
        const match = categories.find(
            (category) => category.slug === params.category
        );
        chips.push({
            key: "category",
            label: match?.name ?? params.category,
            remove: { category: "" },
        });
    }

    if (params.minPrice || params.maxPrice) {
        const label =
            params.minPrice && params.maxPrice
                ? `${money(params.minPrice)} – ${money(params.maxPrice)}`
                : params.minPrice
                    ? `From ${money(params.minPrice)}`
                    : `Up to ${money(params.maxPrice)}`;
        chips.push({ key: "price", label, remove: { minPrice: "", maxPrice: "" } });
    }

    if (params.rating) {
        chips.push({
            key: "rating",
            label: `${params.rating}+ stars`,
            remove: { rating: "" },
        });
    }

    if (params.fileType) {
        chips.push({
            key: "fileType",
            label: params.fileType.toUpperCase().split(",").join(", "),
            remove: { fileType: "" },
        });
    }

    if (chips.length === 0) return null;

    return (
        <ul className="mb-6 flex flex-wrap gap-2" aria-label="Active filters">
            {chips.map((chip) => (
                <li key={chip.key}>
                    <Link
                        href={buildExploreUrl(params, chip.remove)}
                        aria-label={`Remove filter ${chip.label}`}
                        className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-medium transition-colors hover:border-foreground"
                    >
                        {chip.label}
                        <X className="size-3" aria-hidden="true" />
                    </Link>
                </li>
            ))}
        </ul>
    );
}